import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
mkdirSync("screenshots",{recursive:true});
const browser=await chromium.launch({channel:"chrome",args:["--enable-unsafe-swiftshader"]});
try {
const p=await browser.newPage({viewport:{width:1440,height:900},locale:"fr-FR"});
await p.goto(process.argv[2] || "https://abdelrahmene-tabouchi.vercel.app/");
await p.waitForSelector(".hero h1",{timeout:12000});
await p.waitForTimeout(3000);
for(const name of ["accueil","projets","laboratoire","competences","mobile"]){
if(name==="mobile")await p.setViewportSize({width:390,height:844});
await p.locator("#"+(name==="mobile"?"accueil":name)).evaluate(el=>window.scrollTo({top:el.offsetTop-(el.id==="accueil"?0:60),behavior:"instant"}));
await p.waitForTimeout(1250);
await p.screenshot({path:"screenshots/"+name+".jpg",quality:91});
}
} finally {await browser.close()}
