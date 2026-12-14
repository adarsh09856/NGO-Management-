/**
 * Drodul Phendey Ling Foundation
 * 1. Annual Religious Ceremonies and Ritual Offerings (11 items)
 * 2. Drodul Phendey Ling Shedra — Prayer & Ritual Services (21 items)
 * Prices in Bhutanese Ngultrum (Nu.)
 */

export const ANNUAL_CEREMONIES_2026 = [
  { no: 1, lunarDate: '1st Month – 3rd Day', nameEn: 'Peling Kuche', nameZh: '贝林纪念法会', amountNu: 11000 },
  { no: 2, lunarDate: '1st Month – 15th Day', nameEn: 'Chotrul Duechen (Festival of Miracles)', nameZh: '神变节（神变大法会）', amountNu: 11000 },
  { no: 3, lunarDate: '3rd Month – 10th Day', nameEn: 'Zhabdrung Kuche', nameZh: '夏仲仁波切纪念法会', amountNu: 11000 },
  { no: 4, lunarDate: '4th Month – 15th Day', nameEn: 'Saga Dawa Tshokhor', nameZh: '萨嘎达瓦荟供法会', amountNu: 11000 },
  { no: 5, lunarDate: '4th Month – 29th Day', nameEn: 'Mipham Kuche', nameZh: '米庞仁波切纪念法会', amountNu: 11000 },
  { no: 6, lunarDate: '5th Month – 10th Day', nameEn: 'Monkey Month Tshokhor', nameZh: '猴月荟供法会', amountNu: 11000 },
  { no: 7, lunarDate: '6th Month – 4th Day', nameEn: 'Chokhor Duechen (First Turning of the Wheel of Dharma)', nameZh: '转法轮节（初转法轮纪念日）荟供', amountNu: 11000 },
  { no: 8, lunarDate: '9th Month – 22nd Day', nameEn: "Lhabab Duechen (Buddha's Descent from Heaven)", nameZh: '天降日（佛陀从天界返回人间纪念日）荟供', amountNu: 11000 },
  { no: 9, lunarDate: '12th Month – 18th Day', nameEn: 'Kunkhyen Longchen Rabjam Kuche', nameZh: '全知龙钦绕降纪念法会', amountNu: 11000 },
  { no: 10, lunarDate: '12 times annually', nameEn: 'Waxing Moon Tshokhor', nameZh: '上弦月荟供（每年十二次）', amountNu: 108000 },
  { no: 11, lunarDate: '12 times annually', nameEn: 'Waning Moon Tshokhor', nameZh: '下弦月荟供（每年十二次）', amountNu: 108000 }
];

export const PRAYER_RITUAL_SERVICES_2026 = [
  {
    no: 1,
    tibetan: 'བཀའ་འགྱུར།',
    nameEn: 'Kangyur (The Translated Words of the Buddha)',
    nameZh: '《甘珠尔》（佛语译集）',
    tiers: [{ quantity: 'Complete Set', priceNu: 100000 }]
  },
  {
    no: 2,
    tibetan: 'འབུམ།',
    nameEn: 'Bum (Prajñāpāramitā / Perfection of Wisdom)',
    nameZh: '《十万颂般若经》（般若波罗蜜多／智慧圆满）',
    tiers: [{ quantity: 'Complete Set', priceNu: 35000 }]
  },
  {
    no: 3,
    tibetan: 'ཚེ་མདོ། སྡིག་བཤགས།༼བསྡུས་པ༽',
    nameEn: 'Tsedo (Long-Life Sutra) and Concise Confession of Misdeeds',
    nameZh: '长寿经及简略忏悔罪业仪轨',
    tiers: [
      { quantity: '100 Recitations', priceNu: 3000 },
      { quantity: '1,000 Recitations', priceNu: 25000 }
    ]
  },
  {
    no: 4,
    tibetan: 'བཀྲིས་བརྒྱད་པ།',
    nameEn: 'Eight Auspicious Prayers',
    nameZh: '八吉祥祈愿文',
    tiers: [
      { quantity: '100 Recitations', priceNu: 500 },
      { quantity: '1,000 Recitations', priceNu: 9000 },
      { quantity: '10,000 Recitations', priceNu: 15000 },
      { quantity: '100,000 Recitations', priceNu: 20000 }
    ]
  },
  {
    no: 5,
    tibetan: 'སྐྱབས་འགྲོ། ཚིག་བདུན་གསོལ་འདེབས། དུས་གསུམ་སངས་རྒྱས། སངས་རྒྱས་སྨན་བླའི་གཟུགས་སྔགས། རླུང་རྟ། གདུགས་དཀར་བཟློག་པ།',
    nameEn: 'Refuge Prayer; Seven-Line Prayers; Buddhas of three times; Medicine Buddha Mantra; Lungta (Windhorse); White Umbrella (Dukkar) Repelling Ritual',
    nameZh: '皈依祈请文；七句祈请文；三世诸佛祈请文；药师佛心咒；风马祈愿；白伞盖（度噶）遣障仪轨',
    tiers: [
      { quantity: '100 Recitations', priceNu: 500 },
      { quantity: '1,000 Recitations', priceNu: 3000 },
      { quantity: '10,000 Recitations', priceNu: 10000 }
    ]
  },
  {
    no: 6,
    tibetan: 'བར་ཆད་ལམ་སེལ། བསམ་པ་ལྷུན་གྲུབ།',
    nameEn: 'Dispeller of Obstacles (Barche Lamsel) and Spontaneous Fulfilment of Wishes (Sampa Lhendup)',
    nameZh: '遣除障碍祈请文（巴切朗色）及愿望自然成就祈请文（桑巴伦珠）',
    tiers: [
      { quantity: '100 Recitations', priceNu: 1000 },
      { quantity: '1,000 Recitations', priceNu: 5000 },
      { quantity: '10,000 Recitations', priceNu: 10000 },
      { quantity: '100,000 Recitations', priceNu: 51000 }
    ]
  },
  {
    no: 7,
    tibetan: 'སྒྲོལ་མ།',
    nameEn: 'Tara Prayer',
    nameZh: '度母祈愿文',
    tiers: [
      { quantity: '100 Recitations', priceNu: 700 },
      { quantity: '1,000 Recitations', priceNu: 7000 },
      { quantity: '10,000 Recitations', priceNu: 15000 },
      { quantity: '100,000 Recitations', priceNu: 45000 }
    ]
  },
  {
    no: 8,
    tibetan: 'རྒྱ་ནག་སྐག་ཟློག',
    nameEn: 'Chinese Astrology Obstacles-Dispelling Ritual',
    nameZh: '中国占星障碍遣除仪轨',
    tiers: [
      { quantity: '100 Recitations', priceNu: 3000 },
      { quantity: '1,000 Recitations', priceNu: 8000 },
      { quantity: '10,000 Recitations', priceNu: 15000 }
    ]
  },
  {
    no: 9,
    tibetan: 'ཡིག་བརྒྱ།',
    nameEn: 'Hundred-Syllable Mantra',
    nameZh: '百字明咒',
    tiers: [
      { quantity: '100 Recitations', priceNu: 500 },
      { quantity: '1,000 Recitations', priceNu: 3000 },
      { quantity: '10,000 Recitations', priceNu: 6000 },
      { quantity: '100,000 Recitations', priceNu: 15000 }
    ]
  },
  {
    no: 10,
    tibetan: 'རྡོ་རྗེ་སྡེར་མོ། ༼བསྡུས་པ༽',
    nameEn: 'Vajra Claw (Concise)',
    nameZh: '金刚爪（简略仪轨）',
    tiers: [
      { quantity: '100 Recitations', priceNu: 500 },
      { quantity: '1,000 Recitations', priceNu: 1500 },
      { quantity: '10,000 Recitations', priceNu: 6000 },
      { quantity: '100,000 Recitations', priceNu: 10000 }
    ]
  },
  {
    no: 11,
    tibetan: 'རྡོ་རྗེ་སྡེར་མོ། ༼རྒྱས་པ༽',
    nameEn: 'Vajra Claw (Elaborate)',
    nameZh: '金刚爪（广轨）',
    tiers: [{ quantity: '100 Recitations', priceNu: 3000 }]
  },
  {
    no: 12,
    tibetan: 'རྡོ་རྗེ་གཅོད་པ། ༼བསྡུས་པ༽',
    nameEn: 'Vajra Chöd (Concise)',
    nameZh: '金刚施身法（简略）',
    tiers: [
      { quantity: '100 Recitations', priceNu: 500 },
      { quantity: '1,000 Recitations', priceNu: 1000 },
      { quantity: '10,000 Recitations', priceNu: 6000 },
      { quantity: '100,000 Recitations', priceNu: 15000 }
    ]
  },
  {
    no: 13,
    tibetan: 'རྡོ་རྗེ་གཅོད་པ། ༼རྒྱས་པ༽',
    nameEn: 'Vajra Chöd (Elaborate)',
    nameZh: '金刚施身法（广轨）',
    tiers: [
      { quantity: '100 Recitations', priceNu: 5000 },
      { quantity: '1,000 Recitations', priceNu: 10000 }
    ]
  },
  {
    no: 14,
    tibetan: 'རི་བོ་བསངས་མཆོད།',
    nameEn: 'Riwo Sangchö (Mountain Smoke Offering)',
    nameZh: '山净烟供（里沃桑却）',
    tiers: [
      { quantity: '100 Recitations', priceNu: 1000 },
      { quantity: '1,000 Recitations', priceNu: 10000 }
    ]
  },
  {
    no: 15,
    tibetan: 'བརྒྱ་བཞི།',
    nameEn: 'Gyabzhi (Four Hundred Rituals)',
    nameZh: '四百仪轨（嘉布希）',
    tiers: [{ quantity: 'One Day', priceNu: 40000 }]
  },
  {
    no: 16,
    tibetan: 'ཤེར་སྙིང་བདུད་བཟློག',
    nameEn: 'Heart Sutra Demon-Subjugation / Obstacle-Dispelling Ritual',
    nameZh: '《心经》降魔／遣除障碍仪轨',
    tiers: [{ quantity: 'Standard', priceNu: 40000 }]
  },
  {
    no: 17,
    tibetan: 'སྒྲོལ་མ་གཡུལ་བཟློག',
    nameEn: 'Tara War-Averting Ritual',
    nameZh: '度母息战仪轨',
    tiers: [{ quantity: 'Standard', priceNu: 40000 }]
  },
  {
    no: 18,
    tibetan: 'བསྐང་བཤགས།',
    nameEn: 'Kangshak (Fulfilment and Confession Ritual)',
    nameZh: '康夏（酬补忏悔仪轨）',
    tiers: [
      { quantity: 'Dungcha Arrangement', priceNu: 10000 },
      { quantity: 'Entire Sangha', priceNu: 40000 }
    ]
  },
  {
    no: 19,
    tibetan: 'གསོལ་ཁ།',
    nameEn: 'Solkha (Protector Offering Ritual)',
    nameZh: '护法供仪轨（索卡）',
    tiers: [
      { quantity: '100 Recitations', priceNu: 1000 },
      { quantity: '1,000 Recitations', priceNu: 15000 }
    ]
  },
  {
    no: 20,
    tibetan: 'ས་གཟའ་དམ་གསུམ།',
    nameEn: 'Maza Dam Sum (Tibetan ritual title; transliteration retained)',
    nameZh: '玛匝丹松（藏传仪轨名称，暂保留音译）',
    tiers: [{ quantity: '100 Recitations', priceNu: 1000 }]
  },
  {
    no: 21,
    tibetan: 'མར་མེ།',
    nameEn: 'Butter Lamps',
    nameZh: '酥油灯',
    tiers: [
      { quantity: '100 Lamps', priceNu: 2500 },
      { quantity: '1,000 Lamps', priceNu: 25000 }
    ]
  }
];

export default { ANNUAL_CEREMONIES_2026, PRAYER_RITUAL_SERVICES_2026 };
