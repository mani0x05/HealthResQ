import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { Presentation, PresentationFile } from "@oai/artifact-tool";

const workspaceDir = "C:/xampp/htdocs/HEALTHCARE";
const buildDir = path.join(workspaceDir, ".codex-build-fixed-floating");
const skillDir = "C:/Users/oppo/.codex/plugins/cache/openai-primary-runtime/presentations/26.1025.11240/skills/presentations";
const finalPath = path.join(workspaceDir, "deliverables", "fixed_point_and_floating_point_representation.pptx");
const runtimePython = "C:/Users/oppo/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe";

const W = 1280, H = 720;
const colors = { navy: "#102A43", blue: "#1F6FEB", cyan: "#17BEBB", gold: "#F4B942", ink: "#17324D", muted: "#5B7083", pale: "#F6F9FC", line: "#C9D8E5", white: "#FFFFFF", red: "#D64545", green: "#16876A" };

async function saveBlob(file, blob) { await fs.writeFile(file, new Uint8Array(await blob.arrayBuffer())); }

function box(slide, x, y, w, h, fill = "none", radius = undefined) {
  return slide.shapes.add({ geometry: radius ? "roundRect" : "rect", position: { left: x, top: y, width: w, height: h }, fill, line: { style: "solid", fill: fill === "none" ? "none" : fill, width: 0 }, ...(radius ? { borderRadius: radius } : {}) });
}
function text(slide, value, x, y, w, h, style = {}) {
  const s = box(slide, x, y, w, h, "none");
  s.text = value;
  s.text.style = { fontFamily: "Aptos", fontSize: 20, color: colors.ink, breakLine: false, ...style };
  return s;
}
function title(slide, value, sub = "") {
  text(slide, value, 72, 52, 1050, 54, { fontSize: 34, bold: true, color: colors.navy });
  if (sub) text(slide, sub, 74, 112, 1080, 28, { fontSize: 16, color: colors.muted });
  box(slide, 72, 146, 1136, 3, colors.cyan);
}
function footer(slide, page) {
  text(slide, "Number representation", 72, 680, 260, 20, { fontSize: 11, color: colors.muted });
  text(slide, String(page).padStart(2, "0"), 1154, 680, 54, 20, { fontSize: 11, bold: true, color: colors.muted, align: "right" });
}
function bullet(slide, lead, detail, x, y, width) {
  text(slide, "•", x, y, 20, 28, { fontSize: 24, bold: true, color: colors.cyan });
  text(slide, lead, x + 28, y, width, 28, { fontSize: 19, bold: true, color: colors.ink });
  text(slide, detail, x + 28, y + 29, width, 45, { fontSize: 16, color: colors.muted });
}
function label(slide, value, x, y, w, color = colors.blue) { box(slide, x, y, w, 26, color, "rounded-xl"); text(slide, value, x + 10, y + 5, w - 20, 18, { fontSize: 11, bold: true, color: colors.white, align: "center" }); }

const p = Presentation.create({ slideSize: { width: W, height: H } });

// 1 Cover
{
 const s = p.slides.add(); s.background.fill = colors.pale;
 box(s, 0, 0, 26, H, colors.cyan); box(s, 835, 0, 445, H, colors.navy);
 text(s, "DIGITAL NUMBER SYSTEMS", 74, 116, 440, 26, { fontSize: 14, bold: true, color: colors.blue });
 text(s, "Fixed-Point\nand Floating-Point\nRepresentation", 72, 172, 690, 190, { fontSize: 47, bold: true, color: colors.navy });
 text(s, "How computers store real numbers using a finite number of bits", 76, 393, 610, 55, { fontSize: 21, color: colors.muted });
 text(s, "Brief learning presentation", 76, 548, 360, 27, { fontSize: 15, color: colors.ink });
 text(s, "101.101", 874, 160, 300, 80, { fontSize: 52, bold: true, color: colors.gold, align: "center" });
 text(s, "× 2³", 940, 280, 200, 62, { fontSize: 42, bold: true, color: colors.white, align: "center" });
 text(s, "fixed scale   |   variable scale", 865, 405, 315, 30, { fontSize: 16, color: "#BBD6E8", align: "center" });
}

// 2 Core idea
{
 const s = p.slides.add(); s.background.fill = colors.white; title(s, "Why representations matter", "A computer stores bit patterns, so every numeric format makes a trade-off.");
 bullet(s, "Finite storage", "A fixed number of bits can encode only a limited set of values.", 88, 204, 460);
 bullet(s, "Range", "The format determines how large or small a number can be.", 88, 326, 460);
 bullet(s, "Precision", "The distance between representable values determines rounding error.", 88, 448, 460);
 box(s, 680, 200, 430, 330, "#EAF3FA", "rounded-2xl");
 text(s, "A number format answers two questions", 716, 239, 365, 36, { fontSize: 22, bold: true, color: colors.navy, align: "center" });
 text(s, "Where is the binary point?", 728, 322, 340, 35, { fontSize: 22, bold: true, color: colors.blue, align: "center" });
 text(s, "How does its position change?", 718, 402, 360, 35, { fontSize: 22, bold: true, color: colors.cyan, align: "center" });
 footer(s, 2);
}

// 3 Fixed point structure
{
 const s = p.slides.add(); s.background.fill = colors.white; title(s, "Fixed-point representation", "The binary point stays in one predetermined location.");
 text(s, "Example: 8-bit unsigned value with 4 fractional bits", 76, 190, 610, 33, { fontSize: 20, bold: true, color: colors.ink });
 const bits = ["0","1","0","1","1","0","1","0"]; const bx = 110;
 bits.forEach((b,i)=>{ const x=bx+i*112; box(s,x,266,90,80,i<4?"#DCEBFA":"#DEF5F2","rounded-xl"); text(s,b,x,283,90,46,{fontSize:32,bold:true,color:colors.navy,align:"center"}); text(s,i===3?"ones":i===7?"1/16":"",x,355,90,23,{fontSize:12,color:colors.muted,align:"center"}); });
 text(s, "binary point", 506, 235, 145, 24, { fontSize: 13, bold: true, color: colors.red, align: "center" });
 box(s, 554, 246, 3, 118, colors.red);
 text(s, "Integer bits", 156, 394, 290, 30, { fontSize: 18, bold: true, color: colors.blue, align: "center" });
 text(s, "Fractional bits", 662, 394, 290, 30, { fontSize: 18, bold: true, color: colors.green, align: "center" });
 box(s, 130, 492, 1000, 90, "#F6F9FC", "rounded-2xl");
 text(s, "0101.1010₂ = 5 + 1/2 + 1/8 = 5.625₁₀", 170, 518, 920, 38, { fontSize: 25, bold: true, color: colors.navy, align: "center" });
 footer(s, 3);
}

// 4 fixed arithmetic
{
 const s = p.slides.add(); s.background.fill = colors.pale; title(s, "Fixed-point arithmetic", "Software or hardware applies the same scale factor to every value.");
 label(s, "SCALE FACTOR = 2⁴ = 16", 82, 196, 282, colors.blue);
 text(s, "Stored integer", 90, 260, 250, 28, { fontSize: 17, bold: true, color: colors.muted });
 text(s, "90", 90, 300, 170, 54, { fontSize: 38, bold: true, color: colors.navy });
 text(s, "90 ÷ 16 = 5.625", 90, 370, 310, 35, { fontSize: 24, bold: true, color: colors.cyan });
 box(s, 498, 196, 614, 312, colors.white, "rounded-2xl");
 text(s, "Arithmetic consequences", 540, 230, 420, 34, { fontSize: 24, bold: true, color: colors.navy });
 bullet(s, "Addition", "Add stored integers directly when their scales match.", 534, 290, 500);
 bullet(s, "Multiplication", "The product has twice as many fractional bits and often needs rescaling.", 534, 378, 505);
 text(s, "Watch for overflow: a result can exceed the available integer bits.", 86, 574, 980, 34, { fontSize: 19, color: colors.red, bold: true });
 footer(s, 4);
}

// 5 floating format
{
 const s = p.slides.add(); s.background.fill = colors.white; title(s, "Floating-point representation", "The format moves the binary point by storing an exponent.");
 text(s, "IEEE 754 single precision uses 32 bits", 74, 192, 530, 30, { fontSize: 20, bold: true, color: colors.ink });
 const sections = [
  ["Sign", "1 bit", "#FBE3E3", colors.red, 100], ["Exponent", "8 bits", "#DCEBFA", colors.blue, 330], ["Fraction", "23 bits", "#DEF5F2", colors.green, 690]
 ];
 sections.forEach(([name,count,fill,color,x])=>{ box(s,x,272, x===690?390:200,120,fill,"rounded-2xl"); text(s,name,x+10,298,x===690?370:180,30,{fontSize:23,bold:true,color,align:"center"}); text(s,count,x+10,340,x===690?370:180,26,{fontSize:17,color:colors.ink,align:"center"}); });
 text(s, "Value = (−1)ˢ × 1.fraction × 2^(exponent − bias)", 114, 480, 980, 49, { fontSize: 26, bold: true, color: colors.navy, align: "center" });
 text(s, "The exponent provides a wide range. The fraction controls precision.", 152, 558, 905, 32, { fontSize: 19, color: colors.muted, align: "center" });
 footer(s, 5);
}

// 6 worked example
{
 const s = p.slides.add(); s.background.fill = colors.pale; title(s, "Floating-point example", "Encoding 5.25 in normalized binary form.");
 const rows = [
  ["1", "Convert to binary", "5.25₁₀ = 101.01₂"],
  ["2", "Normalize", "101.01₂ = 1.0101₂ × 2²"],
  ["3", "Store fields", "sign = 0, exponent = 2 + 127 = 129, fraction = 0101…"]
 ];
 rows.forEach((r,i)=>{ const y=190+i*118; box(s,86,y,76,76,colors.navy,"rounded-2xl"); text(s,r[0],86,y+17,76,39,{fontSize:28,bold:true,color:colors.white,align:"center"}); text(s,r[1],198,y+4,210,30,{fontSize:20,bold:true,color:colors.blue}); text(s,r[2],198,y+38,805,35,{fontSize:21,color:colors.ink}); });
 box(s,895,548,214,56,colors.cyan,"rounded-2xl"); text(s,"Stored pattern",911,560,182,25,{fontSize:13,bold:true,color:colors.white,align:"center"});
 text(s,"0 | 10000001 | 0101000…", 746, 625, 446, 30, {fontSize:18,bold:true,color:colors.navy,align:"center"});
 footer(s, 6);
}

// 7 Precision
{
 const s = p.slides.add(); s.background.fill = colors.white; title(s, "Precision and numerical limits", "Floating point covers a huge range, but it cannot represent every real number exactly.");
 const cards = [
  ["Rounding", "Many decimal fractions, such as 0.1, repeat in binary. The stored value is an approximation.", colors.blue],
  ["Cancellation", "Subtracting nearly equal numbers can discard meaningful leading digits.", colors.red],
  ["Special values", "IEEE 754 reserves patterns for ±infinity, NaN, and signed zero.", colors.green]
 ];
 cards.forEach((c,i)=>{ const x=74+i*382; box(s,x,214,338,250,"#F6F9FC","rounded-2xl"); box(s,x,214,338,10,c[2]); text(s,c[0],x+25,254,288,34,{fontSize:23,bold:true,color:colors.navy}); text(s,c[1],x+25,314,285,108,{fontSize:17,color:colors.muted}); });
 text(s, "For reliable computations, choose the format and algorithm together.", 74, 548, 1040, 36, { fontSize: 23, bold: true, color: colors.ink });
 footer(s, 7);
}

// 8 comparison table
{
 const s = p.slides.add(); s.background.fill = colors.pale; title(s, "Fixed point and floating point compared", "The better choice depends on the required range, precision, and implementation cost.");
 const x=[74,357,710], widths=[283,353,424];
 ["Characteristic","Fixed point","Floating point"].forEach((h,i)=>{box(s,x[i],190,widths[i],58,i===0?colors.navy:colors.blue,"rounded-xl");text(s,h,x[i]+10,206,widths[i]-20,25,{fontSize:19,bold:true,color:colors.white,align:"center"});});
 const rows=[
 ["Binary point","Fixed location","Moves with exponent"],
 ["Range","Limited by chosen scale","Very wide"],
 ["Precision","Uniform step size","Relative precision changes with magnitude"],
 ["Typical strength","Predictable, efficient arithmetic","Scientific and general-purpose calculations"],
 ["Main risk","Overflow","Rounding and representation error"]
 ];
 rows.forEach((r,ri)=>{const y=248+ri*70; r.forEach((v,ci)=>{box(s,x[ci],y,widths[ci],68,ri%2?colors.white:"#EAF3FA");text(s,v,x[ci]+14,y+16,widths[ci]-28,38,{fontSize:ci===0?16:15,bold:ci===0,color:ci===0?colors.navy:colors.ink,align:ci===0?"center":"left"});});});
 footer(s, 8);
}

// 9 choosing format
{
 const s = p.slides.add(); s.background.fill = colors.white; title(s, "Choosing a numeric format", "Match the format to the problem before writing the arithmetic.");
 box(s,80,204,490,302,"#EAF3FA","rounded-2xl"); text(s,"Choose fixed point when",120,246,405,38,{fontSize:25,bold:true,color:colors.navy,align:"center"});
 text(s,"• The value range is known\n• Exact decimal-like increments matter\n• Hardware cost or deterministic timing matters",128,316,370,130,{fontSize:18,color:colors.ink});
 box(s,650,204,490,302,"#DEF5F2","rounded-2xl"); text(s,"Choose floating point when",690,246,405,38,{fontSize:25,bold:true,color:colors.navy,align:"center"});
 text(s,"• Values span many orders of magnitude\n• A wide dynamic range matters\n• Standard numerical libraries are useful",698,316,370,130,{fontSize:18,color:colors.ink});
 text(s,"Key idea: fixed point fixes the scale; floating point stores the scale.", 136, 578, 1008, 36, {fontSize:24,bold:true,color:colors.blue,align:"center"});
 footer(s, 9);
}

const { finalizePresentation } = await import(pathToFileURL(path.join(skillDir, "container_tools", "artifact_tool_utils.mjs")).href);
await fs.mkdir(path.join(workspaceDir, ".codex-finalizer"), { recursive: true });
await fs.mkdir(path.dirname(finalPath), { recursive: true });
const candidatePath = path.join(buildDir, "candidate.pptx");
await (await PresentationFile.exportPptx(p)).save(candidatePath);
await finalizePresentation({
  explicitTotalSlideCount: 9,
  requiredNativeTableOwnerSlides: [],
  workspaceDir,
  candidatePath,
  finalPath,
  pythonExecutable: runtimePython,
  integrityValidatorPath: path.join(skillDir, "container_tools", "inspect_presentation_package_integrity.py"),
  layoutValidatorPath: path.join(skillDir, "container_tools", "inspect_presentation_layout_geometry.py"),
  layoutArgs: ["--expected-slide-size-emu", "12192000,6858000", "--validate-bullet-geometry", "--validate-heading-fit"],
  fontPolicy: { basis: "design", families: ["Aptos"] },
  verifyArtifactToolImport: true,
  receiptPath: path.join(workspaceDir, ".codex-finalizer", "fixed-floating.validation.json"),
});

for (const [i, slide] of p.slides.items.entries()) {
  await saveBlob(path.join(buildDir, `slide-${String(i+1).padStart(2,"0")}.png`), await p.export({ slide, format: "png", scale: 1 }));
}
