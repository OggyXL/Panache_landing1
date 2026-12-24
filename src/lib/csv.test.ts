import { describe, expect, it } from "vitest";
import { csvFileName, toCsv } from "./csv";

describe("toCsv", () => {
  it("quotes fields with commas, quotes and line breaks", () => {
    expect(
      toCsv(
        ["Year", "Note"],
        [
          ["1", 'a "big", one'],
          ["2", "two\nlines"],
        ],
      ),
    ).toBe('Year,Note\r\n1,"a ""big"", one"\r\n2,"two\nlines"');
  });

  it("keeps Indian-formatted numbers and money as text", () => {
    expect(toCsv(["Amount"], [["₹1,23,456"], ["-5"], ["+2.5%"]])).toBe(
      'Amount\r\n"₹1,23,456"\r\n-5\r\n+2.5%',
    );
  });

  it("neutralises spreadsheet formulas", () => {
    expect(toCsv(["x"], [["=HYPERLINK(1)"], ["@SUM(A1)"], ["-1+2"]])).toBe(
      "x\r\n'=HYPERLINK(1)\r\n'@SUM(A1)\r\n'-1+2",
    );
  });

  it("names files after the caption", () => {
    expect(csvFileName("Yearly schedule (₹)")).toBe("yearly-schedule.csv");
    expect(csvFileName("₹")).toBe("table.csv");
  });
});
