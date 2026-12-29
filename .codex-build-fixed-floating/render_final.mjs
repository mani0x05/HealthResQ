import fs from "node:fs/promises";
import { FileBlob, PresentationFile } from "@oai/artifact-tool";
const deck = await PresentationFile.importPptx(await FileBlob.load("C:/xampp/htdocs/HEALTHCARE/deliverables/fixed_point_and_floating_point_representation.pptx"));
console.log("slides", deck.slides.items.length);
for (let i = 0; i < deck.slides.items.length; i++) {
  const blob = await deck.export({ slide: deck.slides.items[i], format: "png", scale: 1 });
  await blob.save(`C:/xampp/htdocs/HEALTHCARE/.codex-build-fixed-floating/final-${String(i + 1).padStart(2,"0")}.png`);
}
