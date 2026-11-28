/* Hand-authored 16x16 pixel art. Each row is 16 characters. */
(function (global) {
  "use strict";
  var BoM = global.BoM || (global.BoM = {});

  var PAL = {
    K: "#140e18",
    S: "#f0c090",
    D: "#c48458",
    H: "#2c1810",
    W: "#e4dcc8",
    R: "#8c3034",
    B: "#2c4c7c",
    N: "#1a2844",
    G: "#e2b656",
    E: "#2f6b3c",
    L: "#6b4228",
    M: "#d0d6e0",
    C: "#6b2430",
    P: "#f4f0e4",
    Y: "#c4a574",
    F: "#8a5a32",
    U: "#1e4c78",
    Q: "#16324e",
    V: "#3a6a38",
    Z: "#1a120c"
  };

  function rows(text) {
    var lines = text.replace(/^\n/, "").replace(/\n$/, "").split("\n");
    var i;
    for (i = 0; i < lines.length; i++) {
      if (lines[i].length !== 16) throw new Error("sprite row " + i + " is " + lines[i].length + " [" + lines[i] + "]");
    }
    if (lines.length !== 16) throw new Error("sprite height " + lines.length);
    return lines;
  }

  function pack(idle, walk, attack) {
    return { idle: [idle], walk: [idle, walk], attack: [attack || idle] };
  }

  var SET = {
    nephi: pack(rows(
      "................\n" +
      "....HHHHHH......\n" +
      "...HHSSSSHH.....\n" +
      "...HSKSSKSH.....\n" +
      "...HSSSSSSH.....\n" +
      "....SSRRSS......\n" +
      "...RRRRRRRR.....\n" +
      "..RRRRRRRRRR....\n" +
      "..RRR....RRR....\n" +
      "...RRRRRRRR.....\n" +
      "....RR..RR......\n" +
      "....RR..RR......\n" +
      "....LL..LL......\n" +
      "....LL..LL......\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      "....HHHHHH......\n" +
      "...HHSSSSHH.....\n" +
      "...HSKSSKSH.....\n" +
      "...HSSSSSSH.....\n" +
      "....SSRRSS......\n" +
      "...RRRRRRRR.....\n" +
      "..RRRRRRRRRR....\n" +
      "..RRR....RRR....\n" +
      "...RRRRRRRR.....\n" +
      "...RR....RR.....\n" +
      "..RR......RR....\n" +
      "..LL......LL....\n" +
      ".LL........LL...\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      "....HHHHHH......\n" +
      "...HHSSSSHH.....\n" +
      "...HSKSSKSH.....\n" +
      "...HSSSSSSH.....\n" +
      "....SSRRSS......\n" +
      "...RRRRRRRRMMM..\n" +
      "..RRRRRRRRRRMK..\n" +
      "..RRR....RRRM...\n" +
      "...RRRRRRRR.....\n" +
      "....RR..RR......\n" +
      "....RR..RR......\n" +
      "....LL..LL......\n" +
      "....LL..LL......\n" +
      "................\n" +
      "................"
    )),
    ammon: pack(rows(
      "................\n" +
      "....HHHHHH......\n" +
      "...HHSSSSHH.....\n" +
      "...HSKSSKSH.....\n" +
      "...HSSSSSSH.....\n" +
      "....SSBBSS......\n" +
      "...BBBBBBBB.....\n" +
      "..BBBBBBBBBB....\n" +
      "..BBB....GGG....\n" +
      "...BBBBBBB......\n" +
      "....BB..BB......\n" +
      "....BB..BB......\n" +
      "....LL..LL......\n" +
      "....LL..LL......\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      "....HHHHHH......\n" +
      "...HHSSSSHH.....\n" +
      "...HSKSSKSH.....\n" +
      "...HSSSSSSH.....\n" +
      "....SSBBSS......\n" +
      "...BBBBBBBB.....\n" +
      "..BBBBBBBBBB....\n" +
      "..BBB....GGG....\n" +
      "...BBBBBBB......\n" +
      "...BB....BB.....\n" +
      "..BB......BB....\n" +
      "..LL......LL....\n" +
      ".LL........LL...\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      "....HHHHHH......\n" +
      "...HHSSSSHH.....\n" +
      "...HSKSSKSH.....\n" +
      "...HSSSSSSH.....\n" +
      "....SSBBSS......\n" +
      "...BBBBBBBB.M...\n" +
      "..BBBBBBBBBBMK..\n" +
      "..BBB....GGGM...\n" +
      "...BBBBBBB......\n" +
      "....BB..BB......\n" +
      "....BB..BB......\n" +
      "....LL..LL......\n" +
      "....LL..LL......\n" +
      "................\n" +
      "................"
    )),
    moroni: pack(rows(
      "................\n" +
      "...GGGGGGGG.....\n" +
      "...GSSSSSSG.....\n" +
      "...GSKSSKSG.....\n" +
      "...GSSSSSSG.....\n" +
      "....CCBBCC......\n" +
      "...CBBBBBBC.....\n" +
      "..CCBBBBBBCC....\n" +
      "..BBB....BBB....\n" +
      "...BBBBBBBB.....\n" +
      "....BB..BB......\n" +
      "....BB..BB......\n" +
      "....MM..MM......\n" +
      "....MM..MM......\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      "...GGGGGGGG.....\n" +
      "...GSSSSSSG.....\n" +
      "...GSKSSKSG.....\n" +
      "...GSSSSSSG.....\n" +
      "....CCBBCC......\n" +
      "...CBBBBBBC.....\n" +
      "..CCBBBBBBCC....\n" +
      "..BBB....BBB....\n" +
      "...BBBBBBBB.....\n" +
      "...BB....BB.....\n" +
      "..BB......BB....\n" +
      "..MM......MM....\n" +
      ".MM........MM...\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      "...GGGGGGGG.....\n" +
      "...GSSSSSSG.....\n" +
      "...GSKSSKSG.....\n" +
      "...GSSSSSSG.....\n" +
      "....CCBBCC......\n" +
      "...CBBBBBBCMMM..\n" +
      "..CCBBBBBBCCMK..\n" +
      "..BBB....BBBM...\n" +
      "...BBBBBBBB.....\n" +
      "....BB..BB......\n" +
      "....BB..BB......\n" +
      "....MM..MM......\n" +
      "....MM..MM......\n" +
      "................\n" +
      "................"
    )),
    helaman: pack(rows(
      "................\n" +
      "....WWWWWW......\n" +
      "...WWSSSSWW.....\n" +
      "...WSKSSKSW.....\n" +
      "...WSSSSSSW.....\n" +
      "....WWPPWW......\n" +
      "...PPPPPPPP.....\n" +
      "..PPPPPPPPPP....\n" +
      "..PPP....PPP....\n" +
      "...PPPPPPPP.....\n" +
      "....PP..PP......\n" +
      "....PP..PP......\n" +
      "....LL..LL......\n" +
      "....LL..LL......\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      "....WWWWWW......\n" +
      "...WWSSSSWW.....\n" +
      "...WSKSSKSW.....\n" +
      "...WSSSSSSW.....\n" +
      "....WWPPWW......\n" +
      "...PPPPPPPP.....\n" +
      "..PPPPPPPPPP....\n" +
      "..PPP....PPP....\n" +
      "...PPPPPPPP.....\n" +
      "...PP....PP.....\n" +
      "..PP......PP....\n" +
      "..LL......LL....\n" +
      ".LL........LL...\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      "....WWWWWW......\n" +
      "...WWSSSSWW.....\n" +
      "...WSKSSKSW.....\n" +
      "...WSSSSSSW.....\n" +
      "....WWPPWW......\n" +
      "...PPPPPPPP.....\n" +
      "..PPPPPPPPPP....\n" +
      "..PPP....PPP....\n" +
      "...PPPPPPPP.....\n" +
      "....PP..PP......\n" +
      "....PP..PP......\n" +
      "....LL..LL......\n" +
      "....LL..LL......\n" +
      "................\n" +
      "................"
    )),
    teancum: pack(rows(
      "................\n" +
      "...NNNNNNNN.....\n" +
      "...NDDDDDDN.....\n" +
      "...NDKDDKDN.....\n" +
      "...NDDDDDDN.....\n" +
      "....NNRRNN......\n" +
      "...NRRRRRRN.....\n" +
      "..NNRRRRRRNN....\n" +
      "..RRR....RRR....\n" +
      "...RRRRRRRR.....\n" +
      "....RR..RR......\n" +
      "....RR..RR......\n" +
      "....KK..KK......\n" +
      "....KK..KK......\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      "...NNNNNNNN.....\n" +
      "...NDDDDDDN.....\n" +
      "...NDKDDKDN.....\n" +
      "...NDDDDDDN.....\n" +
      "....NNRRNN......\n" +
      "...NRRRRRRN.....\n" +
      "..NNRRRRRRNN....\n" +
      "..RRR....RRR....\n" +
      "...RRRRRRRR.....\n" +
      "...RR....RR.....\n" +
      "..RR......RR....\n" +
      "..KK......KK....\n" +
      ".KK........KK...\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      "...NNNNNNNN.....\n" +
      "...NDDDDDDN.....\n" +
      "...NDKDDKDN.....\n" +
      "...NDDDDDDN.....\n" +
      "....NNRRNN......\n" +
      "...NRRRRRRNMMM..\n" +
      "..NNRRRRRRNNMK..\n" +
      "..RRR....RRRM...\n" +
      "...RRRRRRRR.....\n" +
      "....RR..RR......\n" +
      "....RR..RR......\n" +
      "....KK..KK......\n" +
      "....KK..KK......\n" +
      "................\n" +
      "................"
    )),
    mormon: pack(rows(
      "................\n" +
      "....WWWWWW......\n" +
      "...WWDDDDWW.....\n" +
      "...WDKDDKDW.....\n" +
      "...WDDDDDDW.....\n" +
      "....WWBBWW......\n" +
      "...BBBBBBBB.....\n" +
      "..BBBBBBBBBB....\n" +
      "..BBB....GGG....\n" +
      "...BBBBBBBB.....\n" +
      "....BB..BB......\n" +
      "....BB..BB......\n" +
      "....LL..LL......\n" +
      "....LL..LL......\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      "....WWWWWW......\n" +
      "...WWDDDDWW.....\n" +
      "...WDKDDKDW.....\n" +
      "...WDDDDDDW.....\n" +
      "....WWBBWW......\n" +
      "...BBBBBBBB.....\n" +
      "..BBBBBBBBBB....\n" +
      "..BBB....GGG....\n" +
      "...BBBBBBBB.....\n" +
      "...BB....BB.....\n" +
      "..BB......BB....\n" +
      "..LL......LL....\n" +
      ".LL........LL...\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      "....WWWWWW......\n" +
      "...WWDDDDWW.....\n" +
      "...WDKDDKDW.....\n" +
      "...WDDDDDDW.....\n" +
      "....WWBBWW......\n" +
      "...BBBBBBBB.....\n" +
      "..BBBBBBBBBB....\n" +
      "..BBB....GGG....\n" +
      "...BBBBBBBB.....\n" +
      "....BB..BB......\n" +
      "....BB..BB......\n" +
      "....LL..LL......\n" +
      "....LL..LL......\n" +
      "................\n" +
      "................"
    )),
    samuel: pack(rows(
      "................\n" +
      "....HHHHHH......\n" +
      "...HHDDDDHH.....\n" +
      "...HDKDDKDH.....\n" +
      "...HDDDDDDH.....\n" +
      "....HHPPHH......\n" +
      "...PPPRRPPP.....\n" +
      "..PPPPPPPPPP....\n" +
      "..PPP....PPP....\n" +
      "...PPPPPPPP.....\n" +
      "....PP..PP......\n" +
      "....PP..PP......\n" +
      "....LL..LL......\n" +
      "....LL..LL......\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      "....HHHHHH......\n" +
      "...HHDDDDHH.....\n" +
      "...HDKDDKDH.....\n" +
      "...HDDDDDDH.....\n" +
      "....HHPPHH......\n" +
      "...PPPRRPPP.....\n" +
      "..PPPPPPPPPP....\n" +
      "..PPP....PPP....\n" +
      "...PPPPPPPP.....\n" +
      "...PP....PP.....\n" +
      "..PP......PP....\n" +
      "..LL......LL....\n" +
      ".LL........LL...\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      "....HHHHHH......\n" +
      "...HHDDDDHH.....\n" +
      "...HDKDDKDH.....\n" +
      "...HDDDDDDH.....\n" +
      "....HHPPHH......\n" +
      "...PPPRRPPP.....\n" +
      "..PPPPPPPPPP....\n" +
      "..PPP....PPP....\n" +
      "...PPPPPPPP.....\n" +
      "....PP..PP......\n" +
      "....PP..PP......\n" +
      "....LL..LL......\n" +
      "....LL..LL......\n" +
      "................\n" +
      "................"
    )),
    soldier: pack(rows(
      "................\n" +
      "...MMMMMMMM.....\n" +
      "...MSSSSSSM.....\n" +
      "...MSKSSKSM.....\n" +
      "...MSSSSSSM.....\n" +
      "....MMBBMM......\n" +
      "...MBBBBBBM.....\n" +
      "..MMBBBBBBMM....\n" +
      "..BBB....BBB....\n" +
      "...BBBBBBBB.....\n" +
      "....BB..BB......\n" +
      "....BB..BB......\n" +
      "....LL..LL......\n" +
      "....LL..LL......\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      "...MMMMMMMM.....\n" +
      "...MSSSSSSM.....\n" +
      "...MSKSSKSM.....\n" +
      "...MSSSSSSM.....\n" +
      "....MMBBMM......\n" +
      "...MBBBBBBM.....\n" +
      "..MMBBBBBBMM....\n" +
      "..BBB....BBB....\n" +
      "...BBBBBBBB.....\n" +
      "...BB....BB.....\n" +
      "..BB......BB....\n" +
      "..LL......LL....\n" +
      ".LL........LL...\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      "...MMMMMMMM.....\n" +
      "...MSSSSSSM.....\n" +
      "...MSKSSKSM.....\n" +
      "...MSSSSSSM.....\n" +
      "....MMBBMM......\n" +
      "...MBBBBBBM.M...\n" +
      "..MMBBBBBBMMMK..\n" +
      "..BBB....BBBM...\n" +
      "...BBBBBBBB.....\n" +
      "....BB..BB......\n" +
      "....BB..BB......\n" +
      "....LL..LL......\n" +
      "....LL..LL......\n" +
      "................\n" +
      "................"
    )),
    archer: pack(rows(
      "................\n" +
      "....HHHHHH......\n" +
      "...HHSSSSHH.....\n" +
      "...HSKSSKSH.....\n" +
      "...HSSSSSSH.....\n" +
      "....SSEESS......\n" +
      "...EEEEEEEEE....\n" +
      "..EEEEEEEEEE....\n" +
      "..EEE....FFF....\n" +
      "...EEEEEEEE.....\n" +
      "....EE..EE......\n" +
      "....EE..EE......\n" +
      "....LL..LL......\n" +
      "....LL..LL......\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      "....HHHHHH......\n" +
      "...HHSSSSHH.....\n" +
      "...HSKSSKSH.....\n" +
      "...HSSSSSSH.....\n" +
      "....SSEESS......\n" +
      "...EEEEEEEEE....\n" +
      "..EEEEEEEEEE....\n" +
      "..EEE....FFF....\n" +
      "...EEEEEEEE.....\n" +
      "...EE....EE.....\n" +
      "..EE......EE....\n" +
      "..LL......LL....\n" +
      ".LL........LL...\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      "....HHHHHH......\n" +
      "...HHSSSSHH.....\n" +
      "...HSKSSKSH.....\n" +
      "...HSSSSSSH.....\n" +
      "....SSEESS......\n" +
      "...EEEEEEEEEM...\n" +
      "..EEEEEEEEEEFF..\n" +
      "..EEE....FFFF...\n" +
      "...EEEEEEEE.....\n" +
      "....EE..EE......\n" +
      "....EE..EE......\n" +
      "....LL..LL......\n" +
      "....LL..LL......\n" +
      "................\n" +
      "................"
    )),
    youth: pack(rows(
      "................\n" +
      "....HHHHHH......\n" +
      "...HHSSSSHH.....\n" +
      "...HSKSSKSH.....\n" +
      "...HSSSSSSH.....\n" +
      "....SSPPSS......\n" +
      "...PPPPPPPP.....\n" +
      "..PPPPPPPPPP....\n" +
      "..PPP....PPP....\n" +
      "...PPPPPPPP.....\n" +
      "....PP..PP......\n" +
      "....PP..PP......\n" +
      "....LL..LL......\n" +
      "....LL..LL......\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      "....HHHHHH......\n" +
      "...HHSSSSHH.....\n" +
      "...HSKSSKSH.....\n" +
      "...HSSSSSSH.....\n" +
      "....SSPPSS......\n" +
      "...PPPPPPPP.....\n" +
      "..PPPPPPPPPP....\n" +
      "..PPP....PPP....\n" +
      "...PPPPPPPP.....\n" +
      "...PP....PP.....\n" +
      "..PP......PP....\n" +
      "..LL......LL....\n" +
      ".LL........LL...\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      "....HHHHHH......\n" +
      "...HHSSSSHH.....\n" +
      "...HSKSSKSH.....\n" +
      "...HSSSSSSH.....\n" +
      "....SSPPSS......\n" +
      "...PPPPPPPPM....\n" +
      "..PPPPPPPPPPK...\n" +
      "..PPP....PPPM...\n" +
      "...PPPPPPPP.....\n" +
      "....PP..PP......\n" +
      "....PP..PP......\n" +
      "....LL..LL......\n" +
      "....LL..LL......\n" +
      "................\n" +
      "................"
    )),
    lamanite: pack(rows(
      "................\n" +
      "....HHHHHH......\n" +
      "...HHDDDDHH.....\n" +
      "...HDKDDKDH.....\n" +
      "...HDDDDDDH.....\n" +
      "....RRRRRR......\n" +
      "...RRRRRRRRR....\n" +
      "..RRRRRRRRRR....\n" +
      "..RRR....FFF....\n" +
      "...RRRRRRRR.....\n" +
      "....RR..RR......\n" +
      "....RR..RR......\n" +
      "....KK..KK......\n" +
      "....KK..KK......\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      "....HHHHHH......\n" +
      "...HHDDDDHH.....\n" +
      "...HDKDDKDH.....\n" +
      "...HDDDDDDH.....\n" +
      "....RRRRRR......\n" +
      "...RRRRRRRRR....\n" +
      "..RRRRRRRRRR....\n" +
      "..RRR....FFF....\n" +
      "...RRRRRRRR.....\n" +
      "...RR....RR.....\n" +
      "..RR......RR....\n" +
      "..KK......KK....\n" +
      ".KK........KK...\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      "....HHHHHH......\n" +
      "...HHDDDDHH.....\n" +
      "...HDKDDKDH.....\n" +
      "...HDDDDDDH.....\n" +
      "....RRRRRR......\n" +
      "...RRRRRRRRRFFF.\n" +
      "..RRRRRRRRRRKK..\n" +
      "..RRR....FFF....\n" +
      "...RRRRRRRR.....\n" +
      "....RR..RR......\n" +
      "....RR..RR......\n" +
      "....KK..KK......\n" +
      "....KK..KK......\n" +
      "................\n" +
      "................"
    )),
    robber: pack(rows(
      "................\n" +
      "...ZZZZZZZZ.....\n" +
      "...ZDDDDDDZ.....\n" +
      "...ZDKDDKDZ.....\n" +
      "...ZDDDDDDZ.....\n" +
      "....ZZYYZZ......\n" +
      "...YYYYYYYYY....\n" +
      "..YYYYYYYYYY....\n" +
      "..YYY....MMM....\n" +
      "...YYYYYYYY.....\n" +
      "....YY..YY......\n" +
      "....YY..YY......\n" +
      "....KK..KK......\n" +
      "....KK..KK......\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      "...ZZZZZZZZ.....\n" +
      "...ZDDDDDDZ.....\n" +
      "...ZDKDDKDZ.....\n" +
      "...ZDDDDDDZ.....\n" +
      "....ZZYYZZ......\n" +
      "...YYYYYYYYY....\n" +
      "..YYYYYYYYYY....\n" +
      "..YYY....MMM....\n" +
      "...YYYYYYYY.....\n" +
      "...YY....YY.....\n" +
      "..YY......YY....\n" +
      "..KK......KK....\n" +
      ".KK........KK...\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      "...ZZZZZZZZ.....\n" +
      "...ZDDDDDDZ.....\n" +
      "...ZDKDDKDZ.....\n" +
      "...ZDDDDDDZ.....\n" +
      "....ZZYYZZ......\n" +
      "...YYYYYYYYYMM..\n" +
      "..YYYYYYYYYYMK..\n" +
      "..YYY....MMMM...\n" +
      "...YYYYYYYY.....\n" +
      "....YY..YY......\n" +
      "....YY..YY......\n" +
      "....KK..KK......\n" +
      "....KK..KK......\n" +
      "................\n" +
      "................"
    )),
    chief: pack(rows(
      "................\n" +
      "...GGGGGGGG.....\n" +
      "...GDDDDDDG.....\n" +
      "...GDKDDKDG.....\n" +
      "...GDDDDDDG.....\n" +
      "....GGRRGG......\n" +
      "...RRRRRRRRR....\n" +
      "..RRRRRRRRRR....\n" +
      "..RRR....MMM....\n" +
      "...RRRRRRRR.....\n" +
      "....RR..RR......\n" +
      "....RR..RR......\n" +
      "....KK..KK......\n" +
      "....KK..KK......\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      "...GGGGGGGG.....\n" +
      "...GDDDDDDG.....\n" +
      "...GDKDDKDG.....\n" +
      "...GDDDDDDG.....\n" +
      "....GGRRGG......\n" +
      "...RRRRRRRRR....\n" +
      "..RRRRRRRRRR....\n" +
      "..RRR....MMM....\n" +
      "...RRRRRRRR.....\n" +
      "...RR....RR.....\n" +
      "..RR......RR....\n" +
      "..KK......KK....\n" +
      ".KK........KK...\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      "...GGGGGGGG.....\n" +
      "...GDDDDDDG.....\n" +
      "...GDKDDKDG.....\n" +
      "...GDDDDDDG.....\n" +
      "....GGRRGG......\n" +
      "...RRRRRRRRRMMM.\n" +
      "..RRRRRRRRRRMK..\n" +
      "..RRR....MMMM...\n" +
      "...RRRRRRRR.....\n" +
      "....RR..RR......\n" +
      "....RR..RR......\n" +
      "....KK..KK......\n" +
      "....KK..KK......\n" +
      "................\n" +
      "................"
    )),
    laman: pack(rows(
      "................\n" +
      "...HHHHHHHHH....\n" +
      "..HHSSSSSSHH....\n" +
      "..HSKSSSSKSH....\n" +
      "..HSSSSSSSSH....\n" +
      "...HHYYYYHH.....\n" +
      "..YYYYYYYYYY....\n" +
      ".YYYYYYYYYYYY...\n" +
      ".YYY......YYY...\n" +
      "..YYYYYYYYYY....\n" +
      "...YYY..YYY.....\n" +
      "...YYY..YYY.....\n" +
      "...LLL..LLL.....\n" +
      "...LLL..LLL.....\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      "...HHHHHHHHH....\n" +
      "..HHSSSSSSHH....\n" +
      "..HSKSSSSKSH....\n" +
      "..HSSSSSSSSH....\n" +
      "...HHYYYYHH.....\n" +
      "..YYYYYYYYYY....\n" +
      ".YYYYYYYYYYYY...\n" +
      ".YYY......YYY...\n" +
      "..YYYYYYYYYY....\n" +
      "..YYY....YYY....\n" +
      ".YYY......YYY...\n" +
      ".LLL......LLL...\n" +
      "LLL........LLL..\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      "...HHHHHHHHH....\n" +
      "..HHSSSSSSHH....\n" +
      "..HSKSSSSKSH....\n" +
      "..HSSSSSSSSH....\n" +
      "...HHYYYYHH.....\n" +
      "..YYYYYYYYYYM...\n" +
      ".YYYYYYYYYYYYK..\n" +
      ".YYY......YYYM..\n" +
      "..YYYYYYYYYY....\n" +
      "...YYY..YYY.....\n" +
      "...YYY..YYY.....\n" +
      "...LLL..LLL.....\n" +
      "...LLL..LLL.....\n" +
      "................\n" +
      "................"
    )),
    lemuel: pack(rows(
      "................\n" +
      "....HHHHHH......\n" +
      "...HHDDDDHH.....\n" +
      "...HDKDDKDH.....\n" +
      "...HDDDDDDH.....\n" +
      "....HHEEHH......\n" +
      "...EEEEEEEEE....\n" +
      "..EEEEEEEEEE....\n" +
      "..EEE....EEE....\n" +
      "...EEEEEEEE.....\n" +
      "....EE..EE......\n" +
      "....EE..EE......\n" +
      "....LL..LL......\n" +
      "....LL..LL......\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      "....HHHHHH......\n" +
      "...HHDDDDHH.....\n" +
      "...HDKDDKDH.....\n" +
      "...HDDDDDDH.....\n" +
      "....HHEEHH......\n" +
      "...EEEEEEEEE....\n" +
      "..EEEEEEEEEE....\n" +
      "..EEE....EEE....\n" +
      "...EEEEEEEE.....\n" +
      "...EE....EE.....\n" +
      "..EE......EE....\n" +
      "..LL......LL....\n" +
      ".LL........LL...\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      "....HHHHHH......\n" +
      "...HHDDDDHH.....\n" +
      "...HDKDDKDH.....\n" +
      "...HDDDDDDH.....\n" +
      "....HHEEHH......\n" +
      "...EEEEEEEEEM...\n" +
      "..EEEEEEEEEEK...\n" +
      "..EEE....EEEM...\n" +
      "...EEEEEEEE.....\n" +
      "....EE..EE......\n" +
      "....EE..EE......\n" +
      "....LL..LL......\n" +
      "....LL..LL......\n" +
      "................\n" +
      "................"
    )),
    sam: pack(rows(
      "................\n" +
      ".....HHHH.......\n" +
      "....HHSSHH......\n" +
      "....HSKSSH......\n" +
      "....HSSSSH......\n" +
      ".....SSSS.......\n" +
      "....BBBBBB......\n" +
      "...BBBBBBBB.....\n" +
      "...BBB..BBB.....\n" +
      "....BBBBBB......\n" +
      ".....BBBB.......\n" +
      ".....B..B.......\n" +
      ".....L..L.......\n" +
      ".....L..L.......\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      ".....HHHH.......\n" +
      "....HHSSHH......\n" +
      "....HSKSSH......\n" +
      "....HSSSSH......\n" +
      ".....SSSS.......\n" +
      "....BBBBBB......\n" +
      "...BBBBBBBB.....\n" +
      "...BBB..BBB.....\n" +
      "....BBBBBB......\n" +
      "....BB..BB......\n" +
      "...B......B.....\n" +
      "...L......L.....\n" +
      "..L........L....\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      ".....HHHH.......\n" +
      "....HHSSHH......\n" +
      "....HSKSSH......\n" +
      "....HSSSSH......\n" +
      ".....SSSS.......\n" +
      "....BBBBBB.M....\n" +
      "...BBBBBBBBK....\n" +
      "...BBB..BBBM....\n" +
      "....BBBBBB......\n" +
      ".....BBBB.......\n" +
      ".....B..B.......\n" +
      ".....L..L.......\n" +
      ".....L..L.......\n" +
      "................\n" +
      "................"
    )),
    armor: pack(rows(
      "................\n" +
      "...MMMMMMMM.....\n" +
      "...MSSSSSSM.....\n" +
      "...MKKMMKKM.....\n" +
      "...MSSSSSSM.....\n" +
      "....MMMMMM......\n" +
      "...MNNNNNNNM....\n" +
      "..MMNNNNNNMM....\n" +
      "..NNN....FFF....\n" +
      "...NNNNNNNN.....\n" +
      "....NN..NN......\n" +
      "....NN..NN......\n" +
      "....KK..KK......\n" +
      "....KK..KK......\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      "...MMMMMMMM.....\n" +
      "...MSSSSSSM.....\n" +
      "...MKKMMKKM.....\n" +
      "...MSSSSSSM.....\n" +
      "....MMMMMM......\n" +
      "...MNNNNNNNM....\n" +
      "..MMNNNNNNMM....\n" +
      "..NNN....FFF....\n" +
      "...NNNNNNNN.....\n" +
      "...NN....NN.....\n" +
      "..NN......NN....\n" +
      "..KK......KK....\n" +
      ".KK........KK...\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      "...MMMMMMMM.....\n" +
      "...MSSSSSSM.....\n" +
      "...MKKMMKKM.....\n" +
      "...MSSSSSSM.....\n" +
      "....MMMMMM......\n" +
      "...MNNNNNNNMFFF.\n" +
      "..MMNNNNNNMMKK..\n" +
      "..NNN....FFFF...\n" +
      "...NNNNNNNN.....\n" +
      "....NN..NN......\n" +
      "....NN..NN......\n" +
      "....KK..KK......\n" +
      "....KK..KK......\n" +
      "................\n" +
      "................"
    )),
    sheep: pack(rows(
      "................\n" +
      "................\n" +
      "................\n" +
      "....PPPPPP......\n" +
      "...PPPPPPPP.....\n" +
      "...PPPPPPKK.....\n" +
      "...PPPPPPKS.....\n" +
      "....PPPPPP......\n" +
      "....KK..KK......\n" +
      "....KK..KK......\n" +
      "................\n" +
      "................\n" +
      "................\n" +
      "................\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      "................\n" +
      "................\n" +
      "....PPPPPP......\n" +
      "...PPPPPPPP.....\n" +
      "...PPPPPPKK.....\n" +
      "...PPPPPPKS.....\n" +
      "....PPPPPP......\n" +
      "...KK....KK.....\n" +
      "..KK......KK....\n" +
      "................\n" +
      "................\n" +
      "................\n" +
      "................\n" +
      "................\n" +
      "................"
    ), rows(
      "................\n" +
      "................\n" +
      "................\n" +
      "....PPPPPP......\n" +
      "...PPPPPPPP.....\n" +
      "...PPPPPPKK.....\n" +
      "...PPPPPPKS.....\n" +
      "....PPPPPP......\n" +
      "....KK..KK......\n" +
      "....KK..KK......\n" +
      "................\n" +
      "................\n" +
      "................\n" +
      "................\n" +
      "................\n" +
      "................"
    ))
  };

  var TILE = {
    stone: rows(
      "YYYYYYYYYYYYYYYY\n" +
      "YYYYYYYYYYYYYYYY\n" +
      "YYYYYYYYYYYYYYYY\n" +
      "KKKKKKKKKKKKKKKK\n" +
      "LYYYYYYYYYYYYYYL\n" +
      "LYYYYYYYYYYYYYYL\n" +
      "LYYYYYYYYYYYYYYL\n" +
      "KKKKKKKKKKKKKKKK\n" +
      "YYYYLYYYYYLYYYYY\n" +
      "YYYYLYYYYYLYYYYY\n" +
      "YYYYLYYYYYLYYYYY\n" +
      "KKKKKKKKKKKKKKKK\n" +
      "YLYYYYYYYYYYYYYY\n" +
      "YLYYYYYYYYYYYYYY\n" +
      "YLYYYYYYYYYYYYYY\n" +
      "KKKKKKKKKKKKKKKK"
    ),
    wood: rows(
      "FFFFFFFFFFFFFFFF\n" +
      "FLFFFFLFFFFLFFFF\n" +
      "FFFFFFFFFFFFFFFF\n" +
      "FFFFLFFFFLFFFFFF\n" +
      "FFFFFFFFFFFFFFFF\n" +
      "FFFLFFFFLFFFFLFF\n" +
      "FFFFFFFFFFFFFFFF\n" +
      "KKKKKKKKKKKKKKKK\n" +
      "FFFFFFFFFFFFFFFF\n" +
      "LFFFFLFFFFLFFFFF\n" +
      "FFFFFFFFFFFFFFFF\n" +
      "FFFLFFFFLFFFFLFF\n" +
      "FFFFFFFFFFFFFFFF\n" +
      "FFFFLFFFFLFFFFFF\n" +
      "FFFFFFFFFFFFFFFF\n" +
      "KKKKKKKKKKKKKKKK"
    ),
    sand: rows(
      "YYYYYYYYYYYYYYYY\n" +
      "YLYYYYYYYYYYYYYY\n" +
      "YYYYYYYYKYYYYYYY\n" +
      "YYYYYYYYYYYYYYYY\n" +
      "YYYYYKYYYYYYYYYY\n" +
      "YYYYYYYYYYYYLYYY\n" +
      "YYYYYYYYYYYYYYYY\n" +
      "KYYYYYYYYYYYYYYY\n" +
      "YYYYYYYYYYYYYYYY\n" +
      "YYYYYYLYYYYYYYYY\n" +
      "YYYYYYYYYYYYYYYY\n" +
      "YYYYYYYYYKYYYYYY\n" +
      "YYYYYYYYYYYYYYYY\n" +
      "YYKYYYYYYYYYYYYY\n" +
      "YYYYYYYYYYYYYYYY\n" +
      "LLLLLLLLLLLLLLLL"
    ),
    grass: rows(
      "EVEVEVEVEVEVEVEV\n" +
      "VEVEVEVEVEVEVEVE\n" +
      "EVEVEVEVEVEVEVEV\n" +
      "YYYYYYYYYYYYYYYY\n" +
      "YEYYYYYYYYYYYYYY\n" +
      "YYYYYYYYYYYYYYYY\n" +
      "YYYYYKYYYYYYYYYY\n" +
      "YYYYYYYYYYYYYYYY\n" +
      "YYYYYYYYLYYYYYYY\n" +
      "YYYYYYYYYYYYYYYY\n" +
      "YYKYYYYYYYYYYYYY\n" +
      "YYYYYYYYYYYYYYYY\n" +
      "YYYYYYYYYYYYYKYY\n" +
      "YYYYYYYYYYYYYYYY\n" +
      "LLLLLLLLLLLLLLLL\n" +
      "KKKKKKKKKKKKKKKK"
    ),
    water: rows(
      "UUUUUUUUUUUUUUUU\n" +
      "UQUUUUUQUUUUUUUU\n" +
      "UUUUUUUUUUUUQUUU\n" +
      "PPPPPPPPPPPPPPPP\n" +
      "UUUUUUUUUUUUUUUU\n" +
      "UUUQUUUUUUUUUUUU\n" +
      "UUUUUUUUUQUUUUUU\n" +
      "UUUUUUUUUUUUUUUU\n" +
      "QUUUUUUUUUUUUUQU\n" +
      "UUUUUUUUUUUUUUUU\n" +
      "UUUUUQUUUUUUUUUU\n" +
      "PPPPPPPPPPPPPPPP\n" +
      "UUUUUUUUUUUUUUUU\n" +
      "UUUUUUUQUUUUUUUU\n" +
      "UQUUUUUUUUUUQUUU\n" +
      "UUUUUUUUUUUUUUUU"
    ),
    fort: rows(
      "MMMMMMMMMMMMMMMM\n" +
      "MKKMMKKMMKKMMKKM\n" +
      "MMMMMMMMMMMMMMMM\n" +
      "YYYYYYYYYYYYYYYY\n" +
      "YMYMYMYMYMYMYMYM\n" +
      "MYMYMYMYMYMYMYMY\n" +
      "YMYMYMYMYMYMYMYM\n" +
      "KKKKKKKKKKKKKKKK\n" +
      "YMYMYMYMYMYMYMYM\n" +
      "MYMYMYMYMYMYMYMY\n" +
      "YMYMYMYMYMYMYMYM\n" +
      "YYYYYYYYYYYYYYYY\n" +
      "YLYYYYYYYYYYYYYY\n" +
      "YYYYYYYYYYYYYYYY\n" +
      "LLLLLLLLLLLLLLLL\n" +
      "KKKKKKKKKKKKKKKK"
    ),
    tree: rows(
      "................\n" +
      "......VVVV......\n" +
      "....VVEEEEVV....\n" +
      "...VEEEEEEEV....\n" +
      "...EEEEEEEEV....\n" +
      "....EEEEEE......\n" +
      "......FFFF......\n" +
      "......FFFF......\n" +
      "......FFFF......\n" +
      "......FFFF......\n" +
      ".....FFFFFF.....\n" +
      "................\n" +
      "................\n" +
      "................\n" +
      "................\n" +
      "................"
    ),
    night: rows(
      "NNNNNNNNNNNNNNNN\n" +
      "NKNNNNNNNNNNKNNN\n" +
      "NNNNNNNNNNNNNNNN\n" +
      "NNNNNNKNNNNNNNNN\n" +
      "NNNNNNNNNNNNNNNN\n" +
      "KNNNNNNNNNNNKNNN\n" +
      "NNNNNNNNNNNNNNNN\n" +
      "NNNNNNNNKNNNNNNN\n" +
      "NNNNNNNNNNNNNNNN\n" +
      "NNKNNNNNNNNNNNNN\n" +
      "NNNNNNNNNNNNKNNN\n" +
      "NNNNNNNNNNNNNNNN\n" +
      "NNNNNKNNNNNNNNNN\n" +
      "NNNNNNNNNNNNNNNN\n" +
      "KKKKKKKKKKKKKKKK\n" +
      "ZZZZZZZZZZZZZZZZ"
    ),
    bridge: rows(
      "................\n" +
      "................\n" +
      "FFFFFFFFFFFFFFFF\n" +
      "FKFFFKFFFKFFFKFF\n" +
      "FFFFFFFFFFFFFFFF\n" +
      "FFFKFFFKFFFKFFFK\n" +
      "LLLLLLLLLLLLLLLL\n" +
      "................\n" +
      "................\n" +
      "................\n" +
      "................\n" +
      "................\n" +
      "................\n" +
      "................\n" +
      "................\n" +
      "................"
    )
  };

  var ROLE = {
    nephi: "nephi", people: "soldier", alma: "helaman", ammon: "ammon", samuel: "samuel", moroni: "moroni",
    helaman: "helaman", teancum: "teancum", lehi: "moroni", pahoran: "helaman", moronihah: "soldier",
    mormon: "mormon", soldier: "soldier", archer: "archer", larcher: "archer", youth: "youth",
    lamanite: "lamanite", lcaptain: "chief", robber: "robber", giddianhi: "chief", zerahemnah: "chief",
    kingman: "chief", coriantumr: "chief", gid: "moroni", guard: "armor", watcher: "robber", raider: "lamanite",
    chief: "chief", laman: "laman", lemuel: "lemuel", sam: "sam", armor: "armor"
  };

  function blit(ctx, frame, x, y, scale, flip) {
    var s = scale || 1;
    var r, c, ch, color, sx;
    for (r = 0; r < 16; r++) {
      for (c = 0; c < 16; c++) {
        sx = flip ? 15 - c : c;
        ch = frame[r].charAt(sx);
        color = PAL[ch];
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect(Math.round(x + c * s), Math.round(y + r * s), s, s);
      }
    }
  }

  BoM.Sprites = {
    has: function (name) { return !!SET[name]; },
    fromRole: function (role) { return ROLE[role] || null; },
    draw: function (ctx, name, anim, frame, x, y, flip, scale) {
      var set = SET[name] || SET.soldier;
      var list = set[anim] || set.idle;
      var pic = list[Math.floor((frame || 0) / 6) % list.length];
      blit(ctx, pic, x, y, scale || 1, !!flip);
    },
    tile: function (ctx, name, x, y) {
      if (!TILE[name]) return;
      blit(ctx, TILE[name], x, y, 1, false);
    },
    sky: function (ctx, theme, cam, time) {
      var sky = "#243656";
      var far = "#1a2838";
      var near = "#3e3830";
      if (theme === "jerusalem" || theme === "night" || theme === "ruins" || theme === "wall") {
        sky = "#12182a"; far = "#243044"; near = "#4a4038";
      } else if (theme === "ship") {
        sky = "#1a3358"; far = "#2a4068"; near = "#163050";
      } else if (theme === "canyon") {
        sky = "#d2b48a"; far = "#c49868"; near = "#8a5a32";
      } else if (theme === "oasis") {
        sky = "#87b7d4"; far = "#5a9a62"; near = "#2f6a3a";
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, BoM.W, BoM.H);
      var i, x, h, w, y;
      if (theme === "ship") {
        ctx.fillStyle = "#f4f0e4";
        ctx.beginPath();
        ctx.arc(78, 34, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = sky;
        ctx.beginPath();
        ctx.arc(84, 32, 9, 0, Math.PI * 2);
        ctx.fill();
        for (i = 0; i < 5; i++) {
          x = Math.round(((i * 140 - (cam || 0) * 0.15) % (BoM.W + 160)) - 40);
          ctx.fillStyle = far;
          ctx.fillRect(x, 28 + (i % 3) * 10, 54, 8);
          ctx.fillRect(x + 10, 22 + (i % 3) * 10, 34, 8);
        }
        ctx.fillStyle = near;
        ctx.fillRect(0, 176, BoM.W, 94);
        ctx.fillStyle = "#1e4c78";
        for (i = 0; i < 8; i++) {
          x = Math.round(((i * 80 - (cam || 0) * 0.35) % (BoM.W + 80)) - 20);
          ctx.fillRect(x, 184 + (i % 2) * 6, 36, 3);
        }
        ctx.fillStyle = "rgba(220,230,240,0.4)";
        for (i = 0; i < 40; i++) ctx.fillRect((i * 37 + time * 4) % BoM.W, (i * 19 + time * 5) % 200, 1, 5);
        return;
      }
      if (theme === "jerusalem" || theme === "night" || theme === "ruins" || theme === "wall") {
        ctx.fillStyle = "#f4f0e4";
        for (i = 0; i < 22; i++) ctx.fillRect((i * 47 + 8) % BoM.W, 10 + (i * 13) % 36, i % 5 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1);
      }
      if (theme === "canyon") {
        for (i = 0; i < 4; i++) {
          x = Math.round(((i * 160 - (cam || 0) * 0.15) % (BoM.W + 180)) - 50);
          ctx.fillStyle = far;
          ctx.beginPath();
          ctx.moveTo(x, 200);
          ctx.lineTo(x + 40, 70);
          ctx.lineTo(x + 110, 70);
          ctx.lineTo(x + 150, 200);
          ctx.fill();
        }
      } else if (theme === "oasis") {
        ctx.fillStyle = far;
        ctx.fillRect(0, 150, BoM.W, 120);
        for (i = 0; i < 6; i++) {
          x = Math.round(((i * 90 - (cam || 0) * 0.2) % (BoM.W + 100)) - 20);
          ctx.fillStyle = near;
          ctx.fillRect(x + 8, 120, 4, 50);
          ctx.beginPath();
          ctx.arc(x + 10, 118, 14, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        for (i = 0; i < 5; i++) {
          x = Math.round(((i * 150 - (cam || 0) * 0.12) % (BoM.W + 180)) - 60);
          h = 28 + (i % 3) * 16;
          ctx.fillStyle = far;
          ctx.beginPath();
          ctx.moveTo(x, 130);
          ctx.lineTo(x + 50, 130 - h);
          ctx.lineTo(x + 140, 130);
          ctx.fill();
        }
        for (i = 0; i < 8; i++) {
          x = Math.round(((i * 78 - (cam || 0) * 0.28) % (BoM.W + 100)) - 24);
          h = 70 + (i % 4) * 18;
          w = 28 + (i % 3) * 10;
          ctx.fillStyle = near;
          ctx.fillRect(x, 214 - h, w, h);
          if (theme === "jerusalem" || theme === "wall") {
            ctx.fillStyle = (time + i) % 9 < 5 ? "#e2b656" : "#1a1420";
            ctx.fillRect(x + 6, 214 - h + 14, 5, 6);
            ctx.fillRect(x + 16, 214 - h + 28, 5, 6);
          }
        }
      }
    }
  };

  var oldDraw = BoM.drawActor;
  BoM.drawActor = function (ctx, x, y, opt) {
    opt = opt || {};
    var name = opt.sprite || ROLE[opt.role] || null;
    if (name && SET[name]) {
      var anim = opt.swing ? "attack" : (opt.walk ? "walk" : "idle");
      BoM.Sprites.draw(ctx, name, anim, opt.frame || 0, x, y, !!opt.flip, opt.scale || 1);
      return;
    }
    if (oldDraw) oldDraw(ctx, x, y, opt);
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
