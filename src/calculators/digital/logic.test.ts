import { describe, expect, it } from "vitest";
import * as d from "./logic";

const B = (n: number | string) => BigInt(n);

describe("parsing and writing bases", () => {
  it("parses integers in any base", () => {
    expect(d.parseBigInt("1011", 2)).toBe(B(11));
    expect(d.parseBigInt("0xFF", 16)).toBe(B(255));
    expect(d.parseBigInt("0o755", 8)).toBe(B(493)); // 7×64 + 5×8 + 5
    expect(d.parseBigInt("-z", 36)).toBe(B(-35));
    expect(d.parseBigInt("1,00,000", 10)).toBe(B(100000));
    expect(d.parseBigInt("1010 1010", 2)).toBe(B(170));
  });

  it("rejects bad digits, empty input and bad bases", () => {
    expect(() => d.parseBigInt("12", 2)).toThrow('"2" is not a valid base-2');
    expect(() => d.parseBigInt("", 10)).toThrow("Enter a number");
    expect(() => d.parseBigInt("1.5", 10)).toThrow("whole numbers");
    expect(() => d.parseBigInt("1", 37)).toThrow("2 to 36");
    expect(() => d.parseBigInt("1".repeat(1001), 2)).toThrow("1000 digits");
  });

  it("writes large values exactly", () => {
    expect(d.toBase(B(255), 16)).toBe("FF");
    expect(d.toBase(B(2) ** B(64), 16)).toBe("1" + "0".repeat(16));
    expect(d.toBase(B(-10), 2)).toBe("-1010");
    expect(d.toBase(B(35), 36)).toBe("Z");
  });

  it("groups digits", () => {
    expect(d.group("101101", 4)).toBe("10 1101");
    expect(d.group("-11110000", 4)).toBe("-1111 0000");
    expect(d.groupIndian(B(12345678))).toBe("1,23,45,678");
    expect(d.groupIndian(B(100))).toBe("100");
    expect(d.groupIndian(B(-1000))).toBe("-1,000");
  });

  it("lists division steps and positional terms", () => {
    const steps = d.divisionSteps(B(156), 2);
    expect(steps).toHaveLength(8);
    expect(steps[0]).toEqual({
      dividend: B(156),
      quotient: B(78),
      remainder: 0,
    });
    expect(
      steps
        .map((s) => s.remainder)
        .reverse()
        .join(""),
    ).toBe("10011100");
    expect(d.divisionSteps(B(0), 2)).toHaveLength(1);
    expect(d.positionalTerms("1A")).toEqual([
      { digit: "1", value: 1, power: 1 },
      { digit: "A", value: 10, power: 0 },
    ]);
  });
});

describe("decimal to binary", () => {
  it("converts whole numbers", () => {
    // 156 = 128 + 16 + 8 + 4
    const r = d.decimalToBinary("156");
    expect(r.integerBits).toBe("10011100");
    expect(r.fractionBits).toBe("");
    expect(r.exact).toBe(true);
    expect(d.decimalToBinary("0").integerBits).toBe("0");
    expect(d.decimalToBinary("-5").negative).toBe(true);
    expect(d.decimalToBinary("-0").negative).toBe(false);
  });

  it("converts terminating fractions exactly", () => {
    // 0.625 = 1/2 + 1/8
    const r = d.decimalToBinary("12.625");
    expect(r.integerBits).toBe("1100");
    expect(r.fractionBits).toBe("101");
    expect(r.exact).toBe(true);
    expect(r.fractionSteps).toEqual([
      { value: "0.625", doubled: "1.25", bit: 1 },
      { value: "0.25", doubled: "0.5", bit: 0 },
      { value: "0.5", doubled: "1", bit: 1 },
    ]);
  });

  it("cuts off non-terminating fractions", () => {
    // 0.1 = 0.000110011001100…₂
    const r = d.decimalToBinary("0.1", 8);
    expect(r.fractionBits).toBe("00011001");
    expect(r.exact).toBe(false);
    expect(() => d.decimalToBinary("0.1", 65)).toThrow();
    expect(() => d.decimalToBinary("abc")).toThrow("decimal number");
  });

  it("makes two's complement patterns", () => {
    expect(d.toTwosComplement(B(-1), 8)).toBe("11111111");
    expect(d.toTwosComplement(B(-128), 8)).toBe("10000000");
    expect(d.toTwosComplement(B(127), 8)).toBe("01111111");
    expect(d.toTwosComplement(B(-5), 8)).toBe("11111011");
    expect(d.toTwosComplement(B(-1), 64)).toBe("1".repeat(64));
    expect(() => d.toTwosComplement(B(128), 8)).toThrow("-128 to 127");
    expect(() => d.toTwosComplement(B(-129), 8)).toThrow();
  });
});

describe("binary to decimal", () => {
  it("reads two's complement", () => {
    expect(d.fromTwosComplement("11111011", 8)).toBe(B(-5));
    expect(d.fromTwosComplement("10000000", 8)).toBe(B(-128));
    expect(d.fromTwosComplement("1011", 8)).toBe(B(11)); // padded with zeros
    expect(() => d.fromTwosComplement("111111111", 8)).toThrow("at most 8");
    expect(() => d.fromTwosComplement("12", 8)).toThrow();
  });

  it("converts integers and fractions exactly", () => {
    expect(d.binaryToDecimal("10011100").decimal).toBe("156");
    expect(d.binaryToDecimal("101.011").decimal).toBe("5.375"); // 5 + 1/4 + 1/8
    expect(d.binaryToDecimal("-0.1").decimal).toBe("-0.5");
    expect(d.binaryToDecimal("0b1111").decimal).toBe("15");
    expect(d.binaryToDecimal("-0").decimal).toBe("0");
    // 2^64 − 1 = 18,446,744,073,709,551,615
    expect(d.binaryToDecimal("1".repeat(64)).decimal).toBe(
      "1,84,46,74,40,73,70,95,51,615",
    );
    // 2^-10 = 0.0009765625
    expect(d.binaryToDecimal("0.0000000001").fraction).toBe("0009765625");
  });

  it("rejects invalid input", () => {
    expect(() => d.binaryToDecimal("102")).toThrow("0 and 1");
    expect(() => d.binaryToDecimal("")).toThrow();
    expect(() => d.binaryToDecimal("1.1.1")).toThrow();
    expect(() => d.binaryToDecimal("0." + "1".repeat(65))).toThrow("64 bits");
  });
});

describe("binary arithmetic", () => {
  it("adds, subtracts, multiplies and divides", () => {
    const a = B(11); // 1011
    const b = B(5); // 101
    expect(d.binaryArithmetic(a, b, "add").result).toBe(B(16));
    expect(d.binaryArithmetic(b, a, "subtract").result).toBe(B(-6));
    expect(d.binaryArithmetic(a, b, "multiply").result).toBe(B(55));
    expect(d.binaryArithmetic(a, b, "divide")).toEqual({
      result: B(2),
      remainder: B(1),
    });
    expect(d.binaryArithmetic(B(-7), B(2), "divide")).toEqual({
      result: B(-3),
      remainder: B(-1),
    });
    expect(() => d.binaryArithmetic(a, B(0), "divide")).toThrow(
      "divide by zero",
    );
  });

  it("stays exact beyond 2^53", () => {
    const big = d.parseBigInt("1".repeat(100), 2); // 2^100 − 1
    expect(d.binaryArithmetic(big, B(1), "add").result).toBe(B(2) ** B(100));
  });
});

describe("text and codes", () => {
  it("encodes UTF-8", () => {
    expect(d.utf8Bytes(0x41)).toEqual([0x41]);
    expect(d.utf8Bytes(0xe9)).toEqual([0xc3, 0xa9]); // é
    expect(d.utf8Bytes(0x20ac)).toEqual([0xe2, 0x82, 0xac]); // €
    expect(d.utf8Bytes(0x1f600)).toEqual([0xf0, 0x9f, 0x98, 0x80]); // 😀
    expect(d.utf8Bytes(0x905)).toEqual([0xe0, 0xa4, 0x85]); // अ
  });

  it("turns text into code points", () => {
    expect(d.textToCodes("Hi").map((c) => c.codePoint)).toEqual([72, 105]);
    const emoji = d.textToCodes("😀");
    expect(emoji).toHaveLength(1);
    expect(emoji[0].codePoint).toBe(0x1f600);
    expect(() => d.textToCodes("")).toThrow();
    expect(() => d.textToCodes("a".repeat(501))).toThrow("500");
  });

  it("turns codes into text", () => {
    expect(d.codesToText("72 101 108 108 111", "decimal")).toBe("Hello");
    expect(d.codesToText("48, 69", "hex")).toBe("Hi");
    expect(d.codesToText("U+20AC", "hex")).toBe("€");
    expect(d.codesToText("1000001", "binary")).toBe("A");
    expect(() => d.codesToText("1114112", "decimal")).toThrow("Unicode range");
    expect(() => d.codesToText("D800", "hex")).toThrow("surrogate");
    expect(() => d.codesToText("12x", "decimal")).toThrow("not a valid");
    expect(() => d.codesToText("  ", "decimal")).toThrow();
  });

  it("labels invisible characters", () => {
    expect(d.charLabel(" ")).toBe("Space");
    expect(d.charLabel("\n")).toBe("Line feed");
    expect(d.charLabel("\u0001")).toBe("Control (1)");
    expect(d.charLabel("A")).toBe("A");
  });
});

describe("data sizes", () => {
  it("reads units, bits vs bytes and decimal vs binary", () => {
    expect(d.unitBits("MB")).toBe(8e6);
    expect(d.unitBits("Mb")).toBe(1e6);
    expect(d.unitBits("KiB")).toBe(8192);
    expect(d.unitBits("kb")).toBe(1000);
    expect(d.unitBits("bytes")).toBe(8);
    expect(d.unitBits("GiB")).toBe(8 * 1073741824);
    expect(() => d.unitBits("XB")).toThrow("Unknown unit");
  });

  it("adds a list of sizes", () => {
    // 1.5e9 + 7e8 + 2 × 1,073,741,824 = 4,347,483,648 bytes
    const r = d.sumSizes("1.5 GB, 700 MB, 2 GiB");
    expect(r.items).toHaveLength(3);
    expect(r.bits / 8).toBe(4347483648);
    expect(d.sumSizes("1 KB\n24 B").bits).toBe(8192);
    expect(() => d.sumSizes("")).toThrow();
    expect(() => d.sumSizes("10 apples")).toThrow("Unknown unit");
    expect(() => d.sumSizes("ten MB")).toThrow("Could not read");
  });

  it("has consistent unit table", () => {
    expect(d.dataUnit("GB").bits / d.dataUnit("GiB").bits).toBeCloseTo(
      1e9 / 1073741824,
      12,
    );
    expect(() => d.dataUnit("ZB")).toThrow();
  });
});

describe("transfer time and bandwidth", () => {
  it("computes download time", () => {
    // 4.7 GB = 3.76e10 bits; at 1e8 bit/s = 376 s
    expect(d.transferSeconds(3.76e10, 1e8)).toBeCloseTo(376, 9);
    expect(d.transferSeconds(3.76e10, 1e8, 10)).toBeCloseTo(376 / 0.9, 9);
    expect(d.transferSeconds(0, 1e6)).toBe(0);
    expect(() => d.transferSeconds(1, 0)).toThrow();
    expect(() => d.transferSeconds(1, 1, 100)).toThrow();
  });

  it("computes the speed needed", () => {
    expect(d.requiredBps(3.76e10, 600)).toBeCloseTo(62666666.667, 2);
    expect(() => d.requiredBps(1, 0)).toThrow();
  });

  it("formats durations, speeds and sizes", () => {
    expect(d.formatSeconds(376)).toBe("6 min 16 s");
    expect(d.formatSeconds(90061)).toBe("1 d 1 h 1 min 1 s");
    expect(d.formatSeconds(3600)).toBe("1 h");
    expect(d.formatSeconds(0.5)).toBe("0.5 s");
    expect(d.formatSeconds(0)).toBe("0 s");
    expect(d.formatBps(62666666.67)).toBe("62.67 Mbps");
    expect(d.formatBps(1e9)).toBe("1 Gbps");
    expect(d.formatBps(500)).toBe("500 bps");
    expect(d.formatBytes(3.76e10)).toBe("4.7 GB");
    expect(d.formatBytes(8)).toBe("1 B");
  });
});

describe("IPv4 subnets", () => {
  it("parses and formats addresses", () => {
    // 192×2^24 + 168×2^16 + 1×2^8 + 10
    expect(d.parseIPv4("192.168.1.10")).toBe(3232235786);
    expect(d.formatIPv4(3232235786)).toBe("192.168.1.10");
    expect(d.formatIPv4(4294967295)).toBe("255.255.255.255");
    expect(() => d.parseIPv4("256.1.1.1")).toThrow("0 to 255");
    expect(() => d.parseIPv4("1.2.3")).toThrow();
    expect(d.ipv4Binary(d.parseIPv4("192.168.1.10"))).toBe(
      "11000000.10101000.00000001.00001010",
    );
  });

  it("converts masks and prefixes", () => {
    expect(d.formatIPv4(d.prefixToMask(24))).toBe("255.255.255.0");
    expect(d.formatIPv4(d.prefixToMask(0))).toBe("0.0.0.0");
    expect(d.formatIPv4(d.prefixToMask(32))).toBe("255.255.255.255");
    expect(d.maskToPrefix(d.parseIPv4("255.255.240.0"))).toBe(20);
    expect(d.maskToPrefix(0)).toBe(0);
    expect(d.maskToPrefix(4294967295)).toBe(32);
    expect(() => d.maskToPrefix(d.parseIPv4("255.0.255.0"))).toThrow(
      "ones followed by zeros",
    );
    expect(d.parseMask("/26")).toBe(26);
    expect(d.parseMask("255.255.255.128")).toBe(25);
    expect(() => d.parseMask("33")).toThrow();
    expect(d.parseCidr("10.0.0.5/8")).toEqual({ ip: 167772165, prefix: 8 });
    expect(() => d.parseCidr("1.2.3.4")).toThrow("address/prefix");
    expect(() => d.parseCidr("1.2.3.4/33")).toThrow();
  });

  it("computes a /24", () => {
    const s = d.subnet(d.parseIPv4("192.168.1.10"), 24);
    expect(d.formatIPv4(s.network)).toBe("192.168.1.0");
    expect(d.formatIPv4(s.broadcast)).toBe("192.168.1.255");
    expect(d.formatIPv4(s.firstHost)).toBe("192.168.1.1");
    expect(d.formatIPv4(s.lastHost)).toBe("192.168.1.254");
    expect(d.formatIPv4(s.wildcard)).toBe("0.0.0.255");
    expect(s.usableHosts).toBe(254);
    expect(s.totalAddresses).toBe(256);
  });

  it("computes a /20 from a mask", () => {
    const s = d.subnet(d.parseIPv4("172.16.5.20"), 20);
    expect(d.formatIPv4(s.network)).toBe("172.16.0.0");
    expect(d.formatIPv4(s.broadcast)).toBe("172.16.15.255");
    expect(s.usableHosts).toBe(4094);
  });

  it("handles /31, /32 and /0", () => {
    const p2p = d.subnet(d.parseIPv4("10.0.0.1"), 31);
    expect(d.formatIPv4(p2p.firstHost)).toBe("10.0.0.0");
    expect(d.formatIPv4(p2p.lastHost)).toBe("10.0.0.1");
    expect(p2p.usableHosts).toBe(2);
    const host = d.subnet(d.parseIPv4("8.8.8.8"), 32);
    expect(host.usableHosts).toBe(1);
    expect(d.formatIPv4(host.firstHost)).toBe("8.8.8.8");
    const all = d.subnet(d.parseIPv4("1.2.3.4"), 0);
    expect(all.totalAddresses).toBe(4294967296);
    expect(all.usableHosts).toBe(4294967294);
    expect(d.formatIPv4(all.broadcast)).toBe("255.255.255.255");
  });

  it("names classes and scopes", () => {
    const ip = d.parseIPv4;
    expect(d.ipv4Class(ip("10.1.1.1"))).toBe("A");
    expect(d.ipv4Class(ip("172.16.0.1"))).toBe("B");
    expect(d.ipv4Class(ip("192.168.0.1"))).toBe("C");
    expect(d.ipv4Class(ip("224.0.0.1"))).toMatch(/^D/);
    expect(d.ipv4Class(ip("250.0.0.1"))).toMatch(/^E/);
    expect(d.ipv4Scope(ip("10.1.1.1"))).toMatch(/^Private/);
    expect(d.ipv4Scope(ip("172.31.255.255"))).toMatch(/^Private/);
    expect(d.ipv4Scope(ip("172.32.0.1"))).toBe("Public");
    expect(d.ipv4Scope(ip("8.8.8.8"))).toBe("Public");
    expect(d.ipv4Scope(ip("100.64.0.1"))).toMatch(/CGNAT/);
    expect(d.ipv4Scope(ip("127.0.0.1"))).toMatch(/^Loopback/);
    expect(d.ipv4Scope(ip("169.254.1.1"))).toMatch(/^Link-local/);
    expect(d.ipv4Scope(ip("255.255.255.255"))).toBe("Limited broadcast");
  });
});

describe("bitwise", () => {
  it("parses operands for a width", () => {
    expect(d.parseOperand("-1", 8)).toBe(B(255));
    expect(d.parseOperand("0xFF", 8)).toBe(B(255));
    expect(d.parseOperand("0b1010", 8)).toBe(B(10));
    expect(d.parseOperand("-128", 8)).toBe(B(128));
    expect(() => d.parseOperand("256", 8)).toThrow("-128 to 255");
    expect(() => d.parseOperand("-129", 8)).toThrow();
    expect(d.toSigned(B(255), 8)).toBe(B(-1));
    expect(d.toSigned(B(127), 8)).toBe(B(127));
  });

  it("applies each operation (8-bit)", () => {
    const op = (a: number, b: number, o: d.BitwiseOp) =>
      Number(d.bitwise(B(a), B(b), o, 8));
    expect(op(12, 10, "and")).toBe(8); // 1100 & 1010 = 1000
    expect(op(12, 10, "or")).toBe(14); // 1110
    expect(op(12, 10, "xor")).toBe(6); // 0110
    expect(op(12, 0, "not")).toBe(243); // 1111 0011
    expect(op(12, 2, "shl")).toBe(48);
    expect(op(200, 1, "shl")).toBe(144); // 400 − 256, top bit lost
    expect(op(128, 1, "shr")).toBe(64); // logical fills with 0
    expect(op(128, 1, "sar")).toBe(192); // −128 >> 1 = −64 = 1100 0000
    expect(op(1, 8, "shl")).toBe(0);
    expect(() => op(1, 9, "shl")).toThrow("0 to 8");
  });

  it("works at 64 bits", () => {
    expect(d.bitwise(B(0), B(0), "not", 64)).toBe(B(2) ** B(64) - B(1));
    expect(d.bitwise(B(0), B(0), "not", 32)).toBe(B(4294967295));
  });
});
