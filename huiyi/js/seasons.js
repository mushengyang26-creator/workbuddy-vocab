/**
 * 四季與照片。
 * 十七張都是自己的，一張只出現在一個季節。
 * cover 是首頁全幅封面；photos 是進入該季之後的照片。
 */
export const site = {
  title: "回憶",
  mark: "回憶",
  seasons: [
    {
      id: "spring",
      name: "春",
      index: "01",
      kicker: "樹還綠著",
      line: "走廊很長，你走在亮的那一側。",
      cover: "images/photo_18.jpg",
      coverPosition: "55% center",
      tone: "#8d978c",
      photos: [
        {
          src: "images/photo_05.jpg",
          caption: "放學以後，手還放在頭頂",
          position: "center 32%",
        },
        {
          src: "images/photo_11.jpg",
          caption: "靠得很近的一張",
          position: "center 40%",
        },
      ],
    },
    {
      id: "summer",
      name: "夏",
      index: "02",
      kicker: "天開得很寬",
      line: "沙丘很高，我們站在風裡。",
      cover: "images/photo_03.jpg",
      coverPosition: "center 62%",
      tone: "#c6b48a",
      photos: [
        {
          src: "images/photo_07.jpg",
          caption: "藍帽子，燈是暖的",
          position: "center 42%",
        },
        {
          src: "images/photo_13.jpg",
          caption: "比了個手勢",
          position: "center 40%",
        },
        {
          src: "images/photo_17.jpg",
          caption: "拍立得，兩個人",
          position: "center 36%",
        },
      ],
    },
    {
      id: "autumn",
      name: "秋",
      index: "03",
      kicker: "顏色還是暖的",
      line: "你舉著手機，在拍那片紅。",
      cover: "images/photo_02.jpg",
      coverPosition: "40% 32%",
      tone: "#c4895c",
      photos: [
        {
          src: "images/photo_12.jpg",
          caption: "狐狸耳朵，兩個人",
          position: "center 32%",
        },
        {
          src: "images/photo_15.jpg",
          caption: "這張有點糊，人是清楚的",
          position: "center 36%",
        },
        {
          src: "images/photo_16.jpg",
          caption: "拍立得，一個人",
          position: "center 38%",
        },
      ],
    },
    {
      id: "winter",
      name: "冬",
      index: "04",
      kicker: "燈先亮了",
      line: "晚上還在外面，路燈一盞一盞。",
      cover: "images/photo_06.jpg",
      coverPosition: "center 42%",
      tone: "#243038",
      photos: [
        {
          src: "images/photo_09.jpg",
          caption: "帽子沒摘，燈是暖的",
          position: "center 36%",
        },
        {
          src: "images/photo_10.jpg",
          caption: "你低下頭",
          position: "center 34%",
        },
        {
          src: "images/photo_08.jpg",
          caption: "外面的光很白",
          position: "center 30%",
        },
        {
          src: "images/photo_14.jpg",
          caption: "窗是暗的，人就在旁邊",
          position: "center 36%",
        },
        {
          src: "images/photo_04.jpg",
          caption: "靠在一起",
          position: "center 40%",
        },
      ],
    },
  ],
};
