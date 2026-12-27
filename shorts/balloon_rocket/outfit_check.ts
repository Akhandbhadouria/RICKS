import cast from "./cast.json";
import { MAIN } from "../../kit/character/bean/casting";
const hero = cast.members.find(m => m.id === "hero");
export const correctOutfit = hero?.bean.main === MAIN.main && MAIN.main === "nineties";
console.log(correctOutfit ? "PASS  Hero wears the updated 90s outfit" : "FAIL  Hero must wear the updated 90s outfit");
if (!correctOutfit) process.exitCode = 1;
