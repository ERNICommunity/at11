import assert from "assert";
import fs from "fs";
import { describe, it } from "mocha";

import "../parsers/parserUtil.js";
import { IMenuItem } from "../parsers/types.js";
import { DerbyPub } from "../parsers/einpark/derbypub.js";

const soup = (text: string): IMenuItem => ({ isSoup: true, text, price: NaN });
const dish = (text: string, price: number): IMenuItem => ({
    isSoup: false,
    text,
    price,
});

const weekly: IMenuItem[] = [
    dish("Plzenský hovädzí guláš", 9.9),
    dish("Vyprážaný syr s hranolkami a domácou tatárskou omáčkou", 8.5),
];

const expected: { day: string; date: Date; items: IMenuItem[] }[] = [
    {
        day: "pondelok",
        date: new Date(2026, 10, 9),
        items: [
            soup("Cibuľová polievka so syrom a krutónmi"),
            dish("Kurací cordon bleu, zemiakové pyré, kyslá uhorka", 9.2),
            dish("Bravčové medailónky na zelenom korení, opekané zemiaky", 8.5),
            dish("Bryndzové pirohy so slaninkou a kyslou smotanou", 7.9),
            ...weekly,
        ],
    },
    {
        day: "utorok",
        date: new Date(2026, 10, 10),
        items: [
            soup("Gulášová polievka s mletým mäsom"),
            dish("Španielsky vtáčik, dusená ryža", 9.2),
            dish("Morčacie ragú na koreňovej zelenine, maslové halušky", 8.5),
            dish("Gnocchi so slaninkou, pórom a syrovou omáčkou", 7.9),
            ...weekly,
        ],
    },
    {
        day: "streda",
        date: new Date(2026, 10, 11),
        items: [
            soup("Kurací vývar s rezancami"),
            dish("Plnená paprika, domáca knedľa", 8.5),
            dish("Kuracie prsia na prírodno, zeleninové ragú, ryža", 8.5),
            dish(
                "Tortilla plnená grilovanou zeleninou a balkánskym syrom",
                7.9,
            ),
            ...weekly,
        ],
    },
    {
        day: "štvrtok",
        date: new Date(2026, 10, 12),
        items: [
            soup("Zeleninová krémová polievka"),
            dish(
                "Grilované kuracie prsia plnené suš. paradajkami a mozzarellou, dusená ryža",
                9.2,
            ),
            dish(
                "Bravčové pliecko na divoko, zemiaková kaša, grilovaná koreňová zelenina",
                8.5,
            ),
            dish(
                "Vyprážané šampiňóny, varené zemiaky, domáca tatárska omáčka",
                7.9,
            ),
            ...weekly,
        ],
    },
    {
        day: "piatok",
        date: new Date(2026, 10, 13),
        items: [
            soup("Šampiňónový krém s čerstvými bylinkami"),
            dish(
                "Pečené kačacie stehno, dusená červená kapusta, domáce lokše",
                9.9,
            ),
            dish(
                "Bravčová krkovička na cesnaku a bylinkách, pečené zemiaky, coleslaw",
                8.5,
            ),
            dish(
                "Palacinky, domáci sirup s kúskami lesného ovocia, čerstvá šlahačka",
                7.9,
            ),
            ...weekly,
        ],
    },
];

describe("DerbyPub", () => {
    const parser = new DerbyPub();
    const html = fs.readFileSync("./test/samples/derby-pub.html", {
        encoding: "utf-8",
    });

    for (const { day, date, items } of expected) {
        it(`parses menu for '${day}'`, async () => {
            const menu = await parser.parse(html, date);
            assert.deepStrictEqual(menu, items);
        });
    }
});
