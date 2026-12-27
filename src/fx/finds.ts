import { THEMES } from "../game/themes";

// Things buried in the rock that match the question. One character is one pixel; colours are in sprites.ts.
const BALL = ["...wwwww...", "..wwkkkww..", ".wwwkkkwww.", "wkwwwkwwwkw", "kkwwwwwwwkk", "kkwwwwwwwkk", "wwwkwwwkwww", ".wwkkwkkww.", "..wwwwwww..", "...wwwww..."];
const CUP = ["yyyyyyyyy", "y.yylyy.y", "y.yylyy.y", ".yyylyyy.", "..yylyy..", "...yyy...", "....y....", "...yyy...", "..YYYYY.."];
const BOOT = ["rrrr........", "rrrw........", "rrrrw.......", "rrrrrw......", "rrrrrrrrrr..", "rrrrrrrrrrr.", "wwwwwwwwwwww", "k..k..k..k.."];
const PAD = ["..SS.....SS..", ".SSSSSSSSSSS.", "SSkSSSSSSrSSS", "SkkkSSSSgSySS", "SSkSSSSSSoSSS", "SSSSSSSSSSSSS", "SSS.......SSS", "SS.........SS"];
const HEART = [".rr...rr.", "rwrr.rrrr", "rrrrrrrrr", "rrrrrrrrr", ".rrrrrrr.", "..rrrrr..", "...rrr...", "....r...."];
const DISK = ["mmmsssssmm", "mmmsskssmm", "mmmsskssmm", "mmmmmmmmmm", "mwwwwwwwwm", "mwkkkkkkwm", "mwwwwwwwwm", "mwkkkkwwwm", "mwwwwwwwwm"];
const NOTE = ["....vvvvvv", "....vvvvvv", "....v....v", "....v....v", "....v....v", "..vvv..vvv", ".vvvv.vvvv", ".vvv..vvv."];
const VINYL = ["...kkkkk...", ".kkKKKKKkk.", ".kKkkkkkKk.", "kKkkrrrkkKk", "kKkrrwrrkKk", "kKkkrrrkkKk", ".kKkkkkkKk.", ".kkKKKKKkk.", "...kkkkk..."];
const MIC = ["..SSS..", ".SsSsS.", ".sSsSs.", ".SsSsS.", "..SSS..", "...k...", "...k...", "...k...", "..kkk.."];
const CLAP = ["wkkwwkkwwkk.", "kkwwkkwwkkw.", "KKKKKKKKKKKK", "KwwwwwwwwwwK", "KKKKKKKKKKKK", "KwwwwKwwwwwK", "KKKKKKKKKKKK"];
const CORN = [".lyl.lyl.", "lylylylyl", "ylylylyly", "rwrwrwrwr", "rwrwrwrwr", ".rwrwrwr.", ".rwrwrwr.", ".rwrwrwr."];
const TELLY = ["..s......s..", "...s....s...", "....s..s....", "cccccccccccc", "cgggggggcCCc", "cglggggGcyCc", "cgggggGGcCCc", "cggggGGGcyCc", "cccccccccccc", ".c........c."];
const PIZZA = ["CCCCCCCCCCC", "oyyyyyyyyyo", ".yrryyyyyy.", ".yrryyrryy.", "..yyyyrry..", "..yyyyyyy..", "...yrryy...", "...yrry....", "....yy.....", ".....y....."];
const BURGER = ["..oooooooo..", ".olooloolo.o", "oooooooooooo", "gggggggggggg", "cccccccccccc", "yyyyyyyyyyyy", "oooooooooooo", ".oooooooooo."];
const LOLLY = [".pppppp.", "pwpppppp", "pwpppppp", "pwpppppp", "oooooooo", "oooooooo", "oooooooo", "...tt...", "...tt...", "...tt..."];
const PAW = ["..tt..tt..", "..tt..tt..", "tt......tt", "tt.tttt.tt", "..tttttt..", ".tttttttt.", ".tttttttt.", "..tt..tt.."];
const FISH = ["..w.w.w.....w", ".wwwwwwwww.ww", "wkwwwwwwwwww.", ".wwwwwwwww.ww", "..w.w.w.....w"];
const LEAF = [".......GG", "...GGGgG.", "..GggggG.", ".GggGggG.", ".GgGgggG.", ".GGggGG..", ".GGGG....", "G........"];
const PLANET = [".....ooo.....", "...ooooooo..t", "..oooYoooottt", "..oooooottt..", ".ooYotttooo..", ".otttoooooo..", "tttoooYooo...", "t..ooooooo...", ".....ooo....."];
const FLASK = ["..sss..", "...s...", "..s.s..", "..s.s..", ".s...s.", ".sggsgs", "sggwggs", "sgggggs", ".sssss."];
const ROCKET = ["....r....", "...rrr...", "...www...", "..wwmww..", "..wmmmw..", "..wwmww..", "..wwwww..", ".rwwwwwr.", "rr.www.rr", "...oyo...", "....o...."];
const TILE_A = ["ttttttttt", "ttttktttt", "tttkkkttt", "ttkkttkkt", "ttkkkkktt", "ttkttkktt", "ttktttktt", "ttttttttt"];
const TILE_Z = ["ttttttttt", "ttkkkkktt", "ttttttktt", "tttttkttt", "ttttktttt", "tttkttttt", "ttkkkkktt", "ttttttttt"];
const PENCIL = ["........pp", ".......spp", "......yss.", ".....yyy..", "....yyy...", "...yyy....", "..yyy.....", ".tyy......", "ktt......."];
const GLOBE = ["...mmmm...", ".mmGGmmGm.", ".mGGGGmmm.", "mmGGGmmGGm", "mmmGmmGGGm", "mmmGGmmGGm", ".mmGGmmGm.", ".mmmGmmmm.", "...mmmm...", "....cc....", "..cccccc.."];
const FLAG = ["C.........", "Crrrrr....", "Crrrrrrrr.", "Cwwwwwwwww", "Cwwwwwwwww", "Cmmmmmmmm.", "C...mmmmmm", "C.........", "C.........", "C........."];
const BAG = ["....cccc....", "....c..c....", "CCCCCCCCCCCC", "CCrrCCCCCCCC", "CCrrCCCggCCC", "CCCCCCCggCCC", "yCCCCCCCCCCy", "CCCCCCCCCCCC"];
const CROWN = ["y....y....y", "yy..yyy..yy", "yyyyyyyyyyy", "yyryygyyryy", "YYYYYYYYYYY"];
const SWORD = [".........ss", "........ss.", ".......ss..", "......ss...", ".....ss....", "Y...ss.....", ".Y.ss......", "..Ys.......", ".ccY.......", "cc..Y......"];
const VASE = ["..ooooo..", "...ooo...", "..ooooo..", ".okkokko.", "ooooooooo", "okokokoko", "ooooooooo", ".ooooooo.", "..ooooo..", "..NNNNN.."];
const PAINT = ["...ttttttt..", ".ttrrttmmtt.", "ttrrtttmmttt", "ttttttttttyt", "tggttt..ttyy", "tggttt..tttt", ".ttttttttt..", "...ttttt...."];
const DICE = ["wwwwwwwww", "wkwwwwwkw", "wwwwwwwww", "wwwwkwwww", "wwwwwwwww", "wkwwwwwkw", "wwwwwwwww"];
const DUCK = ["...yyy......", "..yykyy.....", "ooyyyyy.....", "...yyy....y.", ".yyyyyyyyyy.", "yyyyYYYYyyy.", "yyyyyyyyyyy.", ".yyyyyyyyy.."];
const TEDDY = ["CC.....CC", "CtCCCCCtC", ".CCCCCCC.", ".CkCCCkC.", ".CCtttCC.", ".CCtktCC.", "..CCCCC..", ".CCtttCC.", "CCCtttCCC", ".CC...CC."];
const RICE = ["....www....", "...wwwww...", "..wwwwwww..", "..wwwwwww..", ".wwwwwwwww.", ".wwwkkkwww.", "wwwwkkkwwww", "wwwwkkkwwww", ".wwwkkkwww."];
const KATANA = ["...........s", "..........ss", ".........ss.", "........ss..", "......ss....", ".....ss.....", "...Yss......", "...rY.......", "..k.........", "kr.........."];
const FOX = ["w........w", "wr......rw", "wwwwwwwwww", "wrwwwwwwrw", "wkkwwwwkkw", "wwwwwwwwww", ".wrwkkwrw.", "..wwwwww..", "...wwww..."];
const PUMPKIN = [".....GG.....", "....GG......", "..oooooooo..", ".oooooooooo.", "ookkooookkoo", "ookkooookkoo", "oooooooooooo", "ookokkkkokoo", ".ookkkkkkoo.", "..oooooooo.."];
const GIFT = ["...yy.yy...", "....yyy....", "rrrrryrrrrr", "rrrrryrrrrr", "yyyyyyyyyyy", "rrrrryrrrrr", "rrrrryrrrrr", "rrrrryrrrrr", "rrrrryrrrrr"];
const BALLOON = ["..ppppp..", ".pwpppppp", ".pwpppppp", ".pppppppp", "..pppppp.", "...pppp..", "....pp...", "....s....", "...s.....", "....s...."];
const APPLE = ["....cGG..", "....cG...", ".rrr.rrr.", "rwrrrrrrr", "rwrrrrrrr", "rrrrrrrrr", "rrrrrrrrr", ".rrrrrrr.", "..rr.rr.."];
const BOOK = ["mmmmmmmmmm", "mmyyyyyymm", "mmmmmmmmmm", "mmmmmmmmmm", "mmmmmmmmmm", "mmmmmmmmmm", "mwwwwwwwww", "mmmmmmmmmm"];
const LENS = ["..YYYY....", ".YwwmmY...", "YwmmmmmY..", "YmmmmmmY..", "YmmmmmwY..", ".YmmmwY...", "..YYYYcc..", ".......cc.", "........cc"];
const UFO = ["....mmmm....", "...mwmmmm...", "...mmmmmm...", ".ssssssssss.", "sysssyyssysS", ".SSSSSSSSSS.", "....g..g....", "...g....g..."];
const ANCHOR = ["....sss....", "....s.s....", "....sss....", "..sssssss..", "....sss....", "s...sss...s", "ss..sss..ss", ".sssssssss.", "...sssss..."];
const SKULL = ["..wwwwww..", ".wwwwwwww.", "wwwwwwwwww", "wkkwwwwkkw", "wkkwwwwkkw", "wwwwkkwwww", ".wwwwwwww.", "..wkwkwk..", "..wwwwww.."];
const BOTTLE = ["...cc...", "...gg...", "...gg...", "..gggg..", ".gwwwwg.", ".gwkkwg.", ".gwwwwg.", ".gwkkwg.", ".gggggg."];

const SETS: [themes: string[], finds: string[][]][] = [
  [["football", "sport"], [BALL, CUP, BOOT]],
  [["games", "pokemon", "tech", "internet"], [PAD, HEART, DISK]],
  [["music"], [NOTE, VINYL, MIC]],
  [["screen", "tv", "disney", "heroes"], [CLAP, CORN, TELLY]],
  [["food"], [PIZZA, BURGER, LOLLY]],
  [["animals"], [PAW, FISH, LEAF]],
  [["science"], [PLANET, FLASK, ROCKET]],
  [["words"], [TILE_A, TILE_Z, PENCIL]],
  [["world", "countries"], [GLOBE, FLAG, BAG]],
  [["history", "people", "stories", "fantasy"], [CROWN, SWORD, VASE]],
  [["art"], [PAINT, PENCIL, VASE]],
  [["life", "toys", "silly"], [DICE, DUCK, TEDDY]],
  [["anime"], [RICE, KATANA, FOX]],
  [["parties"], [PUMPKIN, GIFT, BALLOON]],
  [["school"], [APPLE, BOOK, PENCIL]],
  [["mystery"], [LENS, UFO, SKULL]],
  [["sea"], [ANCHOR, SKULL, BOTTLE]],
];

export function findsFor(pack: string | undefined): string[][] {
  const theme = THEMES.find((x) => x.packs.includes(pack ?? ""));
  return SETS.find(([themes]) => themes.includes(theme?.id ?? ""))?.[1] ?? [];
}
