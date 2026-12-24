import { defineAll } from "../define";

const twosFaq: [string, string] = [
  "What is two's complement?",
  "It is how computers store negative whole numbers. In n bits, a negative value −x is stored as 2ⁿ − x, which is the same as writing x in binary, flipping every bit and adding 1. For example, −5 in 8 bits is 1111 1011. The top bit is 1 for every negative number.",
];
const exactFaq: [string, string] = [
  "Is there a size limit?",
  "Numbers up to 1,000 digits are converted exactly using big-integer arithmetic, so there is no rounding for long values such as 64-bit or 128-bit numbers.",
];
const mbpsFaq: [string, string] = [
  "What is the difference between Mbps and MB/s?",
  "Mbps (megabits per second) is how internet plans are sold; MB/s (megabytes per second) is what download managers usually show. One byte is 8 bits, so a 100 Mbps connection moves at most 12.5 MB/s.",
];
const kbFaq: [string, string] = [
  "Is 1 KB 1,000 or 1,024 bytes?",
  "Both are in use. In the SI (decimal) system 1 KB = 1,000 bytes and 1 GB = 1,000,000,000 bytes; storage makers and network plans use these. The binary units KiB, MiB and GiB are 1,024-based (1 GiB = 1,073,741,824 bytes). Windows shows binary values but labels them KB, MB and GB, which is why a 1 TB drive appears as about 931 GB.",
];

export const digitalCalculators = defineAll("digital", [
  {
    slug: "binary-calculator",
    title: "Binary Calculator",
    description:
      "Add, subtract, multiply and divide binary numbers, with results in binary, decimal and hex.",
    keywords: [
      "binary calculator",
      "binary addition",
      "binary subtraction",
      "binary multiplication",
      "binary division",
      "base 2 arithmetic",
    ],
    seoTitle: "Binary Calculator - Add, Subtract, Multiply, Divide",
    meta: "Do arithmetic on binary numbers of any length: addition, subtraction, multiplication and division with remainder, with exact binary and decimal results.",
    intro:
      "Type two binary numbers and choose an operation. The calculator works with exact big integers, so even very long binary numbers give exact answers, and shows each result in binary, decimal and hexadecimal.",
    formulas: [
      [
        "Binary value",
        "bₙ…b₁b₀ = bₙ×2ⁿ + … + b₁×2 + b₀",
        "Each bit is worth twice the bit to its right.",
      ],
      [
        "Division",
        "A = Q × B + R",
        "Q is the whole-number quotient (rounded toward zero) and R the remainder.",
      ],
    ],
    example: {
      title: "Example: 1011 + 101",
      steps: ["1011₂ = 11 and 101₂ = 5", "11 + 5 = 16", "16 = 10000₂"],
    },
    faq: [
      [
        "How does binary addition work?",
        "Add column by column from the right as in decimal, but carry when a column reaches 2: 0 + 0 = 0, 0 + 1 = 1, 1 + 1 = 10 (write 0, carry 1), and 1 + 1 + 1 = 11 (write 1, carry 1).",
      ],
      [
        "Can I enter negative binary numbers?",
        "Yes, put a minus sign in front, e.g. -101. Results that are negative are also shown with a minus sign. For fixed-width two's complement patterns use the bitwise calculator or the binary to decimal converter.",
      ],
      [
        "What happens when I divide?",
        "You get a whole-number quotient and a remainder, both in binary and decimal, such that A = quotient × B + remainder. Dividing by zero is not allowed.",
      ],
      exactFaq,
    ],
    related: [
      "bitwise-calculator",
      "binary-to-decimal-converter",
      "decimal-to-binary-converter",
      "hexadecimal-converter",
      "base-converter",
    ],
  },
  {
    slug: "decimal-to-binary-converter",
    title: "Decimal to Binary Converter",
    description:
      "Convert decimal numbers, including fractions and negatives, to binary with division steps.",
    keywords: [
      "decimal to binary",
      "convert decimal to binary",
      "number to binary",
      "base 10 to base 2",
      "twos complement",
      "fraction to binary",
    ],
    seoTitle: "Decimal to Binary Converter - With Division Steps",
    meta: "Convert any decimal number to binary with the repeated division by 2 shown step by step. Supports fractions and 8, 16, 32 or 64-bit two's complement.",
    intro:
      "Enter a decimal number to see it in binary along with the working: the whole part is divided by 2 repeatedly and the fraction is doubled repeatedly. Negative numbers can be shown with a minus sign or as an 8, 16, 32 or 64-bit two's complement pattern.",
    formulas: [
      [
        "Whole part",
        "Divide by 2 repeatedly; the remainders read from bottom to top are the bits",
      ],
      [
        "Fraction",
        "Multiply by 2 repeatedly; the whole-number part (0 or 1) of each result is the next bit",
      ],
      ["Two's complement", "−x in n bits = 2ⁿ − x"],
    ],
    example: {
      title: "Example: 156 and 12.625",
      steps: [
        "156 ÷ 2 = 78 r 0, 78 ÷ 2 = 39 r 0, 39 ÷ 2 = 19 r 1, 19 ÷ 2 = 9 r 1, 9 ÷ 2 = 4 r 1, 4 ÷ 2 = 2 r 0, 2 ÷ 2 = 1 r 0, 1 ÷ 2 = 0 r 1",
        "Reading the remainders upward: 156 = 1001 1100₂",
        "12.625: 12 = 1100₂; 0.625 × 2 = 1.25 → 1, 0.25 × 2 = 0.5 → 0, 0.5 × 2 = 1 → 1, so 12.625 = 1100.101₂",
      ],
    },
    faq: [
      [
        "Why does 0.1 never end in binary?",
        "Only fractions whose denominator is a power of 2 (like 1/2, 3/8) end in binary. 0.1 = 1/10 repeats forever (0.000110011…₂), so it is cut off after the number of bits you choose. This is also why computers show tiny rounding errors with decimals.",
      ],
      twosFaq,
      [
        "What range does each bit width hold?",
        "Signed two's complement holds −128 to 127 in 8 bits, −32,768 to 32,767 in 16 bits, about ±2.1 billion in 32 bits and about ±9.2 quintillion in 64 bits.",
      ],
      exactFaq,
    ],
    related: [
      "binary-to-decimal-converter",
      "binary-calculator",
      "hexadecimal-converter",
      "base-converter",
      "bitwise-calculator",
    ],
  },
  {
    slug: "binary-to-decimal-converter",
    title: "Binary to Decimal Converter",
    description:
      "Convert binary to decimal, including fractions and two's complement, with place values shown.",
    keywords: [
      "binary to decimal",
      "convert binary to decimal",
      "binary to number",
      "base 2 to base 10",
      "twos complement to decimal",
      "binary fraction",
    ],
    seoTitle: "Binary to Decimal Converter - With Place Value Steps",
    meta: "Convert binary numbers to decimal exactly, showing each bit's power of 2. Handles binary fractions and signed 8, 16, 32 or 64-bit two's complement.",
    intro:
      "Enter a binary number to get its exact decimal value and the place values that make it up. Binary fractions such as 101.011 are converted exactly, and fixed-width patterns can be read as signed two's complement numbers.",
    formulas: [
      [
        "Positional value",
        "Value = Σ bitᵢ × 2ⁱ",
        "Positions count from 0 at the right of the point; bits after the point have negative positions (2⁻¹ = 0.5, 2⁻² = 0.25…).",
      ],
      ["Two's complement", "If the top bit is 1: value = unsigned value − 2ⁿ"],
    ],
    example: {
      title: "Example: 1001 1100₂ and 101.011₂",
      steps: [
        "1001 1100 = 2⁷ + 2⁴ + 2³ + 2² = 128 + 16 + 8 + 4 = 156",
        "101.011 = 2² + 2⁰ + 2⁻² + 2⁻³ = 4 + 1 + 0.25 + 0.125 = 5.375",
        "As 8-bit two's complement, 1111 1011 = 251 − 256 = −5",
      ],
    },
    faq: [
      [
        "Is the decimal result exact?",
        "Yes. Every binary fraction has an exact decimal value (because 1/2ⁿ = 5ⁿ/10ⁿ), and whole numbers use big-integer arithmetic, so nothing is rounded.",
      ],
      [
        "Why does 1111 1111 give 255 or −1?",
        "The same bits mean different numbers depending on how they are read. As an unsigned number 1111 1111 is 255; as an 8-bit signed (two's complement) number it is −1. Choose the reading that matches your data.",
      ],
      [
        "What if my pattern is shorter than the bit width?",
        "It is padded with zeros on the left, so it is read as a positive number. Enter all the bits (e.g. all 8 for 8-bit) to read a negative value.",
      ],
      twosFaq,
    ],
    related: [
      "decimal-to-binary-converter",
      "binary-calculator",
      "hexadecimal-converter",
      "bitwise-calculator",
      "base-converter",
    ],
  },
  {
    slug: "hexadecimal-converter",
    title: "Hexadecimal Converter",
    description:
      "Convert hex to decimal, binary and octal, or decimal and binary to hex, with steps.",
    keywords: [
      "hex converter",
      "hex to decimal",
      "decimal to hex",
      "hex to binary",
      "binary to hex",
      "hexadecimal",
    ],
    seoTitle: "Hexadecimal Converter - Hex to Decimal, Binary & Back",
    meta: "Convert hexadecimal to decimal, binary and octal, or decimal and binary to hex, exactly for long numbers, with the place values and division steps shown.",
    intro:
      "Enter a hex, decimal, binary or octal number and pick what it is written in. You get the value in all four bases, plus the working: place values to reach decimal and repeated division by 16 to reach hex.",
    formulas: [
      [
        "Hex to decimal",
        "Value = Σ digitᵢ × 16ⁱ",
        "A = 10, B = 11, C = 12, D = 13, E = 14, F = 15.",
      ],
      ["Decimal to hex", "Divide by 16 repeatedly; read remainders bottom-up"],
      ["Hex ↔ binary", "Each hex digit is exactly 4 bits (F = 1111, A = 1010)"],
    ],
    example: {
      title: "Example: FF₁₆ and 2024",
      steps: [
        "FF = 15 × 16 + 15 = 255 = 1111 1111₂",
        "2024 ÷ 16 = 126 r 8, 126 ÷ 16 = 7 r 14 (E), 7 ÷ 16 = 0 r 7",
        "2024 = 7E8₁₆",
      ],
    },
    faq: [
      [
        "Why do programmers use hex?",
        "One hex digit is exactly four bits, so a byte is always two hex digits. This makes memory addresses, colour codes (#FF8800) and binary data much shorter and easier to read than binary.",
      ],
      [
        "Does the 0x prefix matter?",
        "No. 0xFF and FF are the same here; the prefix just marks a number as hex in code.",
      ],
      ["Are letters case-sensitive?", "No. ff, FF and Ff are all 255."],
      exactFaq,
    ],
    related: [
      "octal-converter",
      "base-converter",
      "binary-to-decimal-converter",
      "decimal-to-binary-converter",
      "ascii-converter",
    ],
  },
  {
    slug: "octal-converter",
    title: "Octal Converter",
    description:
      "Convert octal to decimal, binary and hex, or decimal and binary to octal, with steps.",
    keywords: [
      "octal converter",
      "octal to decimal",
      "decimal to octal",
      "octal to binary",
      "binary to octal",
      "base 8",
    ],
    seoTitle: "Octal Converter - Octal to Decimal, Binary & Hex",
    meta: "Convert octal (base 8) numbers to decimal, binary and hexadecimal, or decimal and binary to octal, exactly and with the working shown step by step.",
    intro:
      "Enter an octal, decimal, binary or hex number to see it in all four bases. The steps show the place values (powers of 8) or the repeated division by 8.",
    formulas: [
      ["Octal to decimal", "Value = Σ digitᵢ × 8ⁱ"],
      ["Decimal to octal", "Divide by 8 repeatedly; read remainders bottom-up"],
      ["Octal ↔ binary", "Each octal digit is exactly 3 bits (7 = 111)"],
    ],
    example: {
      title: "Example: 755₈",
      steps: [
        "755₈ = 7 × 64 + 5 × 8 + 5 = 448 + 40 + 5 = 493",
        "In binary, digit by digit: 7 = 111, 5 = 101, 5 = 101 → 111 101 101₂",
      ],
    },
    faq: [
      [
        "Where is octal still used?",
        "Mostly in Unix and Linux file permissions: chmod 755 means rwx for the owner (7 = 111) and r-x for group and others (5 = 101). It also appears in some older systems and programming languages.",
      ],
      [
        "Which digits are valid in octal?",
        "Only 0 to 7. An 8 or 9 means the number is not octal.",
      ],
      [
        "How do I write octal in code?",
        "Many languages use a 0o prefix (0o755). This converter accepts the number with or without that prefix.",
      ],
    ],
    related: [
      "hexadecimal-converter",
      "base-converter",
      "decimal-to-binary-converter",
      "binary-to-decimal-converter",
    ],
  },
  {
    slug: "base-converter",
    title: "Base Converter",
    description:
      "Convert whole numbers between any two bases from 2 to 36, exactly, with steps.",
    keywords: [
      "base converter",
      "number base conversion",
      "radix converter",
      "base 36",
      "convert base",
      "number system converter",
    ],
    seoTitle: "Base Converter - Any Base 2 to 36, Exact",
    meta: "Convert whole numbers between any bases from 2 to 36 exactly, including very long numbers, with place values and repeated-division steps shown.",
    intro:
      "Enter a number, the base it is written in and the base you want. Digits above 9 use letters (A = 10 up to Z = 35). The result is exact for numbers up to 1,000 digits and also shown in binary, octal, decimal and hex.",
    formulas: [
      ["To decimal", "Value = Σ digitᵢ × baseⁱ"],
      [
        "From decimal",
        "Divide by the target base repeatedly; remainders read bottom-up are the digits",
      ],
    ],
    example: {
      title: "Example: 255 from base 10 to base 2 and base 36",
      steps: [
        "255 ÷ 2 gives remainders 1,1,1,1,1,1,1,1 → 1111 1111₂",
        "255 ÷ 36 = 7 r 3 → 73₃₆ (7 × 36 + 3 = 255)",
      ],
    },
    faq: [
      [
        "Why is 36 the highest base?",
        "There are 10 digits and 26 letters, which gives 36 symbols. Higher bases need extra symbols and are not standardised.",
      ],
      [
        "Can I convert fractions?",
        "This converter handles whole numbers (including negatives). For binary fractions use the decimal to binary or binary to decimal converter.",
      ],
      [
        "How are negative numbers handled?",
        "The minus sign is kept and the digits are converted, e.g. −255 = −FF₁₆. For fixed-width two's complement, use the bitwise calculator.",
      ],
      exactFaq,
    ],
    related: [
      "hexadecimal-converter",
      "octal-converter",
      "decimal-to-binary-converter",
      "binary-to-decimal-converter",
      "binary-calculator",
    ],
  },
  {
    slug: "ascii-converter",
    title: "ASCII Converter",
    description:
      "Convert text to ASCII and Unicode codes in decimal, hex and binary, and codes back to text.",
    keywords: [
      "ascii converter",
      "text to ascii",
      "ascii to text",
      "ascii code",
      "text to binary",
      "unicode code point",
      "utf-8 bytes",
    ],
    seoTitle: "ASCII Converter - Text to Codes (Decimal, Hex, Binary)",
    meta: "Convert text to ASCII codes in decimal, hex and binary, with Unicode code points and UTF-8 bytes for other characters, or turn a list of codes back into text.",
    intro:
      "Type text to see the code of every character in decimal, hexadecimal and binary, with the UTF-8 bytes used to store it. Or paste a list of codes to decode them back into text. Characters beyond ASCII (such as ₹, é, अ or emoji) are shown honestly as Unicode code points.",
    formulas: [
      [
        "ASCII",
        "Codes 0–127",
        "Letters A–Z are 65–90, a–z are 97–122, digits 0–9 are 48–57, space is 32.",
      ],
      [
        "UTF-8",
        "1 byte for 0–127, 2 bytes up to 2,047, 3 bytes up to 65,535, 4 bytes above",
      ],
    ],
    example: {
      title: "Example: “Hi₹”",
      steps: [
        "H = 72 (0x48, 01001000), i = 105 (0x69, 01101001)",
        "₹ is not ASCII: its Unicode code point is U+20B9 (8377)",
        "In UTF-8 ₹ takes 3 bytes: E2 82 B9",
      ],
    },
    faq: [
      [
        "What is the difference between ASCII and Unicode?",
        "ASCII is a 7-bit code with 128 characters: English letters, digits, punctuation and control codes. Unicode covers every writing system, including Indian scripts and emoji, and its first 128 code points are identical to ASCII.",
      ],
      [
        "What is “extended ASCII”?",
        "Codes 128–255 were used by several incompatible 8-bit code pages, so there is no single “extended ASCII”. This converter shows such characters by their Unicode code point instead, which is unambiguous.",
      ],
      [
        "Why does one character use several bytes?",
        "UTF-8, the standard text encoding on the web, stores ASCII in one byte and other characters in two to four bytes. For example, the Hindi letter अ (U+0905) is E0 A4 85.",
      ],
      [
        "Are spaces kept?",
        "Yes. Every space and line break is converted, including any at the start or end (space is 32, line feed is 10).",
      ],
    ],
    related: [
      "hexadecimal-converter",
      "decimal-to-binary-converter",
      "binary-to-decimal-converter",
      "base-converter",
    ],
  },
  {
    slug: "data-size-calculator",
    title: "Data Size Calculator",
    description:
      "Convert and add file sizes in bits, bytes, KB, MB, GB, TB and KiB, MiB, GiB, TiB.",
    keywords: [
      "data size calculator",
      "file size converter",
      "mb to gb",
      "gb to gib",
      "bytes calculator",
      "kb mb gb",
    ],
    seoTitle: "Data Size Calculator - Convert & Add KB, MB, GB, GiB",
    meta: "Convert data sizes between bits, bytes, KB, MB, GB, TB and binary KiB, MiB, GiB, or add up a list of file sizes, with decimal vs binary units explained.",
    intro:
      "Convert a file or storage size between any units, or add a list of sizes such as “1.5 GB, 700 MB, 2 GiB” to get the total. Both decimal (1 KB = 1,000 bytes) and binary (1 KiB = 1,024 bytes) units are supported.",
    formulas: [
      ["Bits and bytes", "1 byte (B) = 8 bits (b)"],
      ["Decimal (SI)", "1 KB = 1,000 B; 1 MB = 1,000 KB; 1 GB = 1,000 MB"],
      ["Binary (IEC)", "1 KiB = 1,024 B; 1 MiB = 1,024 KiB; 1 GiB = 1,024 MiB"],
    ],
    example: {
      title: "Example: why a 500 GB drive shows about 465 GB",
      steps: [
        "500 GB = 500 × 10⁹ = 500,000,000,000 bytes",
        "1 GiB = 1,073,741,824 bytes",
        "500,000,000,000 ÷ 1,073,741,824 ≈ 465.66 GiB, which Windows labels “GB”",
      ],
    },
    faq: [
      kbFaq,
      [
        "Is Mb the same as MB?",
        "No. A lower-case b means bits and an upper-case B means bytes, so 8 Mb = 1 MB. Network speeds are quoted in bits, file sizes in bytes.",
      ],
      [
        "How do I write sizes in the add-up box?",
        "Write a number and a unit for each item, separated by commas, plus signs or new lines, e.g. “1.5 GB, 700 MB, 2 GiB”. Units are KB, MB, GB, TB, PB, the binary KiB…PiB forms, bits (Kb, Mb, Gb) or plain B.",
      ],
    ],
    related: [
      "data-storage-converter",
      "download-time-calculator",
      "upload-time-calculator",
      "bandwidth-calculator",
    ],
  },
  {
    slug: "download-time-calculator",
    title: "Download Time Calculator",
    description:
      "How long a file takes to download at your internet speed, or the speed you need.",
    keywords: [
      "download time calculator",
      "download speed",
      "how long to download",
      "internet speed",
      "mbps to mb/s",
      "file download time",
    ],
    seoTitle: "Download Time Calculator - File Size & Internet Speed",
    meta: "Find how long a download takes from the file size and your internet speed in Mbps or MB/s, with an optional overhead allowance, or the speed needed.",
    intro:
      "Enter the file size and your download speed to estimate how long the download takes, with times at common plan speeds for comparison. You can add an overhead allowance for real-world slowdowns, or work backwards to the speed needed to finish in a set time.",
    formulas: [
      ["Time", "Time (s) = size in bits ÷ (speed in bits/s × (1 − overhead%))"],
      ["Bits and bytes", "Size in bits = size in bytes × 8"],
    ],
    example: {
      title: "Example: a 4.7 GB file at 100 Mbps",
      steps: [
        "4.7 GB = 4.7 × 10⁹ × 8 = 37,600,000,000 bits",
        "100 Mbps = 100,000,000 bits per second",
        "37,600,000,000 ÷ 100,000,000 = 376 s = 6 min 16 s",
      ],
    },
    faq: [
      mbpsFaq,
      [
        "Why is my download slower than the calculation?",
        "The result assumes your full plan speed. Wi-Fi signal, other devices on the network, the server's own speed and protocol overhead all reduce it. Use the overhead box (for example 10%) or measure your real speed with a speed test.",
      ],
      [
        "Does this use GB or GiB?",
        "Choose either. GB is 1,000,000,000 bytes and GiB is 1,073,741,824 bytes. Files shown in Windows as “GB” are usually GiB.",
      ],
    ],
    related: [
      "upload-time-calculator",
      "bandwidth-calculator",
      "data-size-calculator",
      "data-storage-converter",
    ],
  },
  {
    slug: "upload-time-calculator",
    title: "Upload Time Calculator",
    description:
      "How long a file takes to upload at your upload speed, or the speed you need.",
    keywords: [
      "upload time calculator",
      "upload speed",
      "how long to upload",
      "internet upload",
      "video upload time",
      "backup upload time",
    ],
    seoTitle: "Upload Time Calculator - File Size & Upload Speed",
    meta: "Estimate how long an upload or cloud backup takes from the file size and your upload speed in Mbps or MB/s, with an optional overhead allowance.",
    intro:
      "Enter the size of what you are uploading (a video, a backup, a set of photos) and your upload speed to estimate the time. Upload speeds are often much lower than download speeds, so check the upload figure of your plan or a speed test.",
    formulas: [
      [
        "Time",
        "Time (s) = size in bits ÷ (upload speed in bits/s × (1 − overhead%))",
      ],
    ],
    example: {
      title: "Example: a 2 GB video at 20 Mbps upload",
      steps: [
        "2 GB = 2 × 10⁹ × 8 = 16,000,000,000 bits",
        "16,000,000,000 ÷ 20,000,000 = 800 s",
        "800 s = 13 min 20 s",
      ],
    },
    faq: [
      mbpsFaq,
      [
        "Why is upload slower than download?",
        "Many connections, especially some broadband and mobile plans, are asymmetric: they give more capacity to downloads because most people download far more than they upload. Many fibre plans are symmetric. Check your plan or run a speed test.",
      ],
      [
        "Why does a cloud backup take longer than estimated?",
        "Backup apps often throttle themselves, upload many small files with extra overhead, or pause when the computer sleeps. Add an overhead allowance for a more realistic estimate.",
      ],
    ],
    related: [
      "download-time-calculator",
      "bandwidth-calculator",
      "data-size-calculator",
      "data-storage-converter",
    ],
  },
  {
    slug: "bandwidth-calculator",
    title: "Bandwidth Calculator",
    description:
      "Data transferred from bandwidth and time, and bandwidth needed for monthly data or users.",
    keywords: [
      "bandwidth calculator",
      "bandwidth requirement",
      "data transfer calculator",
      "mbps to gb",
      "monthly bandwidth",
      "streaming bandwidth",
    ],
    seoTitle: "Bandwidth Calculator - Data Transfer & Speed Needed",
    meta: "Work out how much data a connection transfers over time, the average bandwidth for a monthly data volume, or the bandwidth needed for users or streams.",
    intro:
      "Three calculations in one: how much data a link moves in a given time, the average speed needed to carry a monthly data volume, and the bandwidth needed for a number of users or video streams at once, with spare capacity for peaks.",
    formulas: [
      ["Data", "Data (bits) = bandwidth (bits/s) × time (s) × utilisation"],
      [
        "Average bandwidth",
        "Bandwidth = monthly data (bits) ÷ seconds in the month",
      ],
      ["Users", "Bandwidth = users × bitrate × (1 + spare capacity%)"],
    ],
    example: {
      title: "Example: 500 GB per 30-day month",
      steps: [
        "500 GB = 4 × 10¹² bits",
        "30 days = 2,592,000 s",
        "4 × 10¹² ÷ 2,592,000 ≈ 1.54 Mbps on average",
      ],
    },
    faq: [
      [
        "Is average bandwidth enough?",
        "Usually not. Traffic is uneven: most of it happens in busy hours. The monthly figure gives the absolute minimum; a link sized for peaks is typically several times larger.",
      ],
      [
        "What bitrate should I use for a video stream?",
        "It depends on the service, resolution and codec. Use the figure the streaming or video-call service recommends for the quality you want.",
      ],
      mbpsFaq,
    ],
    related: [
      "download-time-calculator",
      "upload-time-calculator",
      "data-size-calculator",
      "ip-subnet-calculator",
    ],
  },
  {
    slug: "ip-subnet-calculator",
    title: "IP Subnet Calculator",
    description:
      "IPv4 network, broadcast, host range, usable hosts and masks from CIDR or a subnet mask.",
    keywords: [
      "subnet calculator",
      "ip subnet",
      "cidr calculator",
      "subnet mask",
      "ipv4 calculator",
      "wildcard mask",
      "network address",
    ],
    seoTitle: "IP Subnet Calculator - IPv4 CIDR, Mask & Host Range",
    meta: "Calculate an IPv4 subnet's network and broadcast address, first and last host, usable hosts, wildcard mask, class and private or public status.",
    intro:
      "Enter an IPv4 address with a CIDR prefix (192.168.1.10/24) or with a subnet mask (255.255.255.0) to get the network and broadcast addresses, the usable host range and count, the wildcard mask, the address class and whether it is private, public or special-use. This calculator covers IPv4 only.",
    formulas: [
      ["Network", "Network = address AND mask"],
      ["Broadcast", "Broadcast = network OR wildcard (wildcard = NOT mask)"],
      [
        "Hosts",
        "Usable hosts = 2^(32 − prefix) − 2",
        "Except /31 (2 hosts, RFC 3021) and /32 (1 host).",
      ],
    ],
    example: {
      title: "Example: 172.16.5.20 with mask 255.255.240.0",
      steps: [
        "255.255.240.0 = /20 (20 one-bits)",
        "Network = 172.16.0.0, broadcast = 172.16.15.255",
        "Usable hosts = 2¹² − 2 = 4,094 (172.16.0.1 to 172.16.15.254)",
      ],
    },
    faq: [
      [
        "Why are two addresses not usable?",
        "In a normal subnet the first address identifies the network and the last is the broadcast address, so neither is given to a device. For a /24 that leaves 254 of 256 addresses.",
      ],
      [
        "What about /31 and /32?",
        "A /31 has only two addresses. RFC 3021 allows both to be used as hosts on point-to-point links, with no network or broadcast address. A /32 identifies a single host, often used for loopbacks and routes.",
      ],
      [
        "Which addresses are private?",
        "RFC 1918 reserves 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16 for private networks. 100.64.0.0/10 is shared address space used by ISPs for carrier-grade NAT, and 127.0.0.0/8 is loopback.",
      ],
      ["Does it support IPv6?", "No, this calculator is IPv4 only."],
    ],
    related: [
      "bitwise-calculator",
      "binary-to-decimal-converter",
      "bandwidth-calculator",
      "decimal-to-binary-converter",
    ],
  },
  {
    slug: "bitwise-calculator",
    title: "Bitwise Calculator",
    description:
      "AND, OR, XOR, NOT and logical or arithmetic shifts for 8, 16, 32 or 64-bit values.",
    keywords: [
      "bitwise calculator",
      "and or xor",
      "bit shift calculator",
      "bitwise not",
      "left shift",
      "right shift",
    ],
    seoTitle: "Bitwise Calculator - AND, OR, XOR, NOT & Bit Shifts",
    meta: "Apply bitwise AND, OR, XOR, NOT, left shift and logical or arithmetic right shift to 8, 16, 32 or 64-bit values, shown in binary, hex and decimal.",
    intro:
      "Enter one or two values in decimal, binary (0b…), octal (0o…) or hex (0x…), pick an operation and a bit width. The result is shown as a bit pattern, in hex, and as both unsigned and signed (two's complement) decimal, so you can check code that works with flags and masks.",
    formulas: [
      ["AND", "Bit is 1 only if both bits are 1"],
      ["OR / XOR", "OR: 1 if either is 1. XOR: 1 if exactly one is 1"],
      ["NOT", "Flips every bit; for n bits, NOT x = 2ⁿ − 1 − x"],
      [
        "Shifts",
        "x << k = x × 2ᵏ (bits past the width are lost); logical x >>> k fills with 0; arithmetic x >> k copies the sign bit",
      ],
    ],
    example: {
      title: "Example: 12 AND 10 (8-bit)",
      steps: [
        "12 = 0000 1100, 10 = 0000 1010",
        "AND = 0000 1000 = 8",
        "12 OR 10 = 14, 12 XOR 10 = 6, NOT 12 = 1111 0011 = 243 (−13 signed)",
      ],
    },
    faq: [
      [
        "What is the difference between >> and >>>?",
        "Both move bits to the right. A logical shift (>>> in Java and JavaScript) fills the left with zeros. An arithmetic shift (>> on signed integers) copies the sign bit, so a negative number stays negative: −128 >> 1 = −64.",
      ],
      [
        "Why does NOT 12 give 243 and −13?",
        "In 8 bits NOT 0000 1100 is 1111 0011. Read as unsigned that is 243; read as signed two's complement it is −13. Both are shown.",
      ],
      [
        "Can I enter negative numbers?",
        "Yes. A negative decimal is stored as its two's complement pattern for the chosen width, e.g. −1 in 8 bits is 1111 1111.",
      ],
    ],
    related: [
      "binary-calculator",
      "decimal-to-binary-converter",
      "hexadecimal-converter",
      "ip-subnet-calculator",
    ],
  },
]);
