import type { BackdropId } from "@/lib/study/types";

const DARK: Record<Exclude<BackdropId, "image" | "plain">, string> = {
  mist: "radial-gradient(1100px 640px at 0% 0%, #245c49 0%, transparent 58%), radial-gradient(900px 560px at 100% 100%, #1d3d5c 0%, transparent 55%), #10241f",
  lagoon: "radial-gradient(1100px 640px at 100% 0%, #1d4e72 0%, transparent 58%), radial-gradient(860px 520px at 0% 100%, #24345c 0%, transparent 55%), #10202c",
  sand: "radial-gradient(1100px 640px at 0% 100%, #6a4a2c 0%, transparent 58%), radial-gradient(860px 520px at 100% 0%, #5c4a28 0%, transparent 55%), #2a2016",
  bloom: "radial-gradient(1000px 600px at 80% 0%, #6a3a4a 0%, transparent 58%), radial-gradient(860px 540px at 0% 100%, #3a3058 0%, transparent 55%), #241820",
};

const LIGHT: Record<Exclude<BackdropId, "image" | "plain">, string> = {
  mist: "radial-gradient(1100px 640px at 0% 0%, #b7d8c8 0%, transparent 60%), radial-gradient(900px 560px at 100% 100%, #c5d7ea 0%, transparent 58%), #e7f3ec",
  lagoon: "radial-gradient(1100px 640px at 100% 0%, #b9d4ea 0%, transparent 60%), radial-gradient(860px 520px at 0% 100%, #d4d0ea 0%, transparent 58%), #e7f0f8",
  sand: "radial-gradient(1100px 640px at 0% 100%, #f0d3b4 0%, transparent 60%), radial-gradient(860px 520px at 100% 0%, #efe3b8 0%, transparent 58%), #f8f1e6",
  bloom: "radial-gradient(1000px 600px at 80% 0%, #f3c9d2 0%, transparent 60%), radial-gradient(860px 540px at 0% 100%, #ddd4f0 0%, transparent 58%), #f8eef2",
};

export function backdropBackground(id: BackdropId | undefined, image: string | null | undefined, light: boolean): string {
  if (id === "image" && image?.startsWith("data:image/")) {
    const scrim = light ? "rgba(243,240,232,0.78)" : "rgba(12,14,18,0.72)";
    return `linear-gradient(${scrim}, ${scrim}), url("${image}") center / cover no-repeat`;
  }
  const key = id && id in DARK ? (id as keyof typeof DARK) : "mist";
  return light ? LIGHT[key] : DARK[key];
}
