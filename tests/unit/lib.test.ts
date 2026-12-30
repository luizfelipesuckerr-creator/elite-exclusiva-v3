import { describe, expect, it } from "vitest";
import { contactLink, normalizeWhatsapp, productMessage } from "@/lib/contact";
import { dateInput, discount, endOfDay, parsePrice, periodStatus, priceInput, slugify, startOfDay } from "@/lib/format";
import { isPhotoPath } from "@/lib/photo";

describe("preço", () => {
  it.each([
    ["129,90", 12990], ["1.299,90", 129990], ["129.90", 12990], ["R$ 129", 12900], ["1.299", 129900],
    ["0,5", 50], ["19,99", 1999], ["", null], ["abc", null], ["0", null], ["-10", null], ["1,2,3", null], ["10,999", null],
  ])("%s", (text, cents) => expect(parsePrice(text)).toBe(cents));
  it("ida e volta", () => expect(parsePrice(priceInput(123456))).toBe(123456));
  it("desconto", () => expect(discount(20000, 15000)).toBe(25));
});

describe("período da promoção", () => {
  const p = { active: true, starts_at: startOfDay("2026-12-10"), ends_at: endOfDay("2026-12-20") };
  const at = (s: string) => Date.parse(s);
  it("agendada até a meia-noite de Brasília", () => expect(periodStatus(p, at("2026-12-10T02:59:59Z"))).toBe("agendada"));
  it("ativa no primeiro instante", () => expect(periodStatus(p, at("2026-12-10T03:00:00Z"))).toBe("ativa"));
  it("ativa até o fim do último dia", () => expect(periodStatus(p, at("2026-12-21T02:59:59Z"))).toBe("ativa"));
  it("encerrada depois", () => expect(periodStatus(p, at("2026-12-21T03:00:00Z"))).toBe("encerrada"));
  it("desativada", () => expect(periodStatus({ ...p, active: false }, at("2026-12-15T00:00:00Z"))).toBe("desativada"));
  it("a data volta igual ao formulário", () => {
    expect(dateInput(p.starts_at)).toBe("2026-12-10");
    expect(dateInput(p.ends_at)).toBe("2026-12-20");
  });
});

describe("whatsapp", () => {
  it.each([
    ["(11) 98765-4321", "5511987654321"], ["+55 11 98765-4321", "5511987654321"], ["011 98765-4321", "5511987654321"],
    ["1932345678", "551932345678"], ["98765-4321", null], ["", null],
  ])("%s", (text, digits) => expect(normalizeWhatsapp(text)).toBe(digits));
  it("mensagem leva nome e código", () => {
    const { href } = contactLink({ whatsapp: "5511987654321" }, productMessage({ name: "Vestido & Cia", code: "EE-1" }, "https://x/y"));
    expect(new URL(href).searchParams.get("text")).toContain("Vestido & Cia (código EE-1)");
  });
  it("sem número vai para o Instagram", () => expect(contactLink({ whatsapp: null }, "oi").channel).toBe("instagram"));
});

it("slug", () => expect(slugify("  Vestido Longo Açaí — Nº 2! ")).toBe("vestido-longo-acai-no-2".replace("-no-", "-n-")));
it("caminho de foto não aceita travessia", () => {
  expect(isPhotoPath("fotos/3f2b8c1e-0000-4000-8000-000000000000")).toBe(true);
  expect(isPhotoPath("fotos/../../x")).toBe(false);
  expect(isPhotoPath("https://mal.example/x")).toBe(false);
});
