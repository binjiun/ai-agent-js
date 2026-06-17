import { z } from "zod";
import { defineTool } from "../utils/func-tool.js";

function normalizeUnit(unit) {
  return unit.trim().toLowerCase();
}

function convertUnit({ value, from_unit, to_unit }) {
  const from = normalizeUnit(from_unit);
  const to = normalizeUnit(to_unit);

  if (from === to) {
    return {
      value,
      from_unit,
      to_unit,
      result: value,
      formula: "same unit",
    };
  }

  const conversions = {
    "c:f": {
      convert: (v) => (v * 9) / 5 + 32,
      formula: "F = C * 9/5 + 32",
    },
    "f:c": {
      convert: (v) => ((v - 32) * 5) / 9,
      formula: "C = (F - 32) * 5/9",
    },
    "km:mile": {
      convert: (v) => v * 0.621371,
      formula: "mile = km * 0.621371",
    },
    "mile:km": {
      convert: (v) => v / 0.621371,
      formula: "km = mile / 0.621371",
    },
    "kg:lb": {
      convert: (v) => v * 2.20462,
      formula: "lb = kg * 2.20462",
    },
    "lb:kg": {
      convert: (v) => v / 2.20462,
      formula: "kg = lb / 2.20462",
    },
  };

  const key = `${from}:${to}`;
  const rule = conversions[key];

  if (!rule) {
    return {
      error: `不支援的單位組合：${from_unit} -> ${to_unit}`,
      supported_pairs: ["C <-> F", "km <-> mile", "kg <-> lb"],
    };
  }

  const result = Number(rule.convert(value).toFixed(4));

  return {
    value,
    from_unit,
    to_unit,
    result,
    formula: rule.formula,
  };
}

export const convertUnitTool = defineTool({
  name: "convert_unit",
  description: "進行單位換算（C/F、km/mile、kg/lb）",
  fn: convertUnit,
  parameters: z.object({
    value: z.number().describe("數值，例如 25"),
    from_unit: z.string().describe("原始單位，例如 C、km、kg"),
    to_unit: z.string().describe("目標單位，例如 F、mile、lb"),
  }),
});
