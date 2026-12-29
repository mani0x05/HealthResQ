import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { FileBlob, PresentationFile } from "@oai/artifact-tool";

const workspaceDir = "C:/xampp/htdocs/HEALTHCARE";
const skillDir = "C:/Users/oppo/.codex/plugins/cache/openai-primary-runtime/presentations/26.1025.11240/skills/presentations";
const runtimePython = "C:/Users/oppo/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe";
const sourcePath = path.join(workspaceDir, "deliverables", "fixed_point_and_floating_point_representation.pptx");
const finalPath = path.join(workspaceDir, "deliverables", "fixed_point_and_floating_point_representation_with_details.pptx");
const candidatePath = path.join(workspaceDir, ".codex-build-fixed-floating", "cover-details-candidate.pptx");

const presentation = await PresentationFile.importPptx(await FileBlob.load(sourcePath));
const found = await presentation.inspect({
  select: "$.slides[0].elements[?(@.text == 'Brief learning presentation')]",
  include: ["id", "text", "position", "style"],
});
if (found.recordCount !== 1) throw new Error("Could not locate the cover subtitle.");
const anchor = found.records[0];
const target = presentation.resolve(anchor.id);
target.text = "Name: B. Suraj\nRoll No: 25H51A6771\nSection: CSD-B";
target.position = { left: 76, top: 405, width: 610, height: 96 };
target.text.style = { fontFamily: "Aptos", fontSize: 18, color: "#17324D", bold: true };

const after = await presentation.inspect({
  select: "$.slides[0].elements[?(@.id == '" + anchor.id + "')]",
  include: ["id", "text", "position", "style"],
});
if (!after.ndjson.includes("25H51A6771")) throw new Error("Cover details were not applied.");

const { finalizePresentation } = await import(pathToFileURL(path.join(skillDir, "container_tools", "artifact_tool_utils.mjs")).href);
await fs.mkdir(path.join(workspaceDir, ".codex-finalizer"), { recursive: true });
await (await PresentationFile.exportPptx(presentation)).save(candidatePath);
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
  receiptPath: path.join(workspaceDir, ".codex-finalizer", "fixed-floating-with-details.validation.json"),
});
