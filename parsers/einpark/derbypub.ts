import { Cheerio, load } from "cheerio";
import type { Element } from "domhandler";

import { IMenuItem, IParser } from "../types.js";
import { format } from "date-fns";

export class DerbyPub implements IParser {
    public readonly urlFactory = () => "https://derbypub.sk/#obedove-menu";

    public parse(html: string, date: Date): Promise<IMenuItem[]> {
        const $ = load(html);
        const groups = $("#fm-obed .d-fm__group");
        const todayText = format(date, "d. M.");

        // daily groups are headed e.g. "Pondelok <span>9. 11.</span>"
        const dayGroup = groups.filter(
            (_, el) => $(el).find("h3 > span").text().trim() === todayText,
        );
        if (dayGroup.length === 0) {
            return Promise.resolve([]);
        }

        // weekly offer is headed e.g. "Stála týždenná ponuka <span>9. 11. – 13. 11.</span>"
        const weeklyGroup = groups.filter((_, el) =>
            $(el).find("h3").text().toLowerCase().includes("týždenná"),
        );

        const dayMenu = [
            ...parseGroup(dayGroup.first()),
            ...parseGroup(weeklyGroup.first()),
        ];
        return Promise.resolve(dayMenu);

        function parseGroup(group: Cheerio<Element>): IMenuItem[] {
            return group
                .find("li.d-fm__row")
                .toArray()
                .map((row) => parseRow($(row)));
        }

        function parseRow(row: Cheerio<Element>): IMenuItem {
            const text = normalize(row.find(".d-fm__n").text());
            const kind = row.find(".d-fm__k").text().trim().toLowerCase();
            if (kind.startsWith("polievka")) {
                return { isSoup: true, text, price: NaN };
            }
            const price = parseFloat(
                row.find(".d-fm__p").text().replace(",", "."),
            );
            return { isSoup: false, text, price };
        }

        function normalize(str: string) {
            return str.replace(/\s+/g, " ").trim().capitalizeFirstLetter();
        }
    }
}
