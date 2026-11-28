import { BadgeDefinition, CharacterId, CharacterProfile, WorldLevel } from '../types/game';

export const CHARACTERS: Record<CharacterId, CharacterProfile> = {
  aisyah: {
    id: 'aisyah',
    name: 'Aisyah',
    roleTitle: 'Pembawa Bola Kristal Ungu',
    specialty: 'Petunjuk Makna Kata',
    accentColor: '#A855F7',
    description:
      'Penjaga cahaya ungu yang mampu membaca bayangan arti di balik huruf-huruf Arab kuno melalui Bola Kristalnya.',
  },
  kareem: {
    id: 'kareem',
    name: 'Kareem',
    roleTitle: 'Pembaca Gulungan Perkamen',
    specialty: 'Susunan Kalimat & Gerbang Rune',
    accentColor: '#F59E0B',
    description:
      'Cendekiawan muda yang mahir merangkai potongan naskah perkamen untuk membuka gerbang batu yang terkunci.',
  },
  shameem: {
    id: 'shameem',
    name: 'Shameem',
    roleTitle: 'Pemegang Lentera Penjelajah',
    specialty: 'Sorotan Kosakata Benda',
    accentColor: '#FBBF24',
    description:
      'Peneliti berkacamata yang menggunakan lentera perunggu hangatnya untuk menyingkap benda tersembunyi di kegelapan.',
  },
  fox: {
    id: 'fox',
    name: 'Najm',
    roleTitle: 'Rubah Magis Berkalung Bintang',
    specialty: 'Maskot Penjaga Semangat',
    accentColor: '#FB923C',
    description:
      'Rubah kecil bercahaya biru langit dengan liontin bintang emas yang memandu tim di setiap misteri malam.',
  },
  wiseOwl: {
    id: 'wiseOwl',
    name: 'Hikmah',
    roleTitle: 'Burung Hantu Cendekiawan',
    specialty: 'Penjaga Bingkai Perkamen',
    accentColor: '#F59E0B',
    description:
      'Burung hantu kecil berkacamata emas yang setia mengangguk menyemangati pembaca gulungan kuno.',
  },
  wingedCat: {
    id: 'wingedCat',
    name: 'Qamar',
    roleTitle: 'Kucing Bersayap Kupu-Kupu',
    specialty: 'Pembawa Pesan Langit',
    accentColor: '#38BDF8',
    description:
      'Kucing bersayap cahaya yang terbang melayang membawa gulungan kecil di angkasa malam.',
  },
  crystalChameleon: {
    id: 'crystalChameleon',
    name: 'Yaqut',
    roleTitle: 'Bunglon Kristal Magis',
    specialty: 'Penjaga Cahaya Permata',
    accentColor: '#C084FC',
    description:
      'Bunglon kristal ungu berkilau yang memancarkan semangat di sisi arena petualangan.',
  },
};

export interface ArabicCheerPhrase {
  arabic: string;
  transliteration: string;
  meaning: string;
}

export const ARABIC_CHEER_PHRASES: Record<CharacterId, ArabicCheerPhrase[]> = {
  aisyah: [
    { arabic: 'أَحْسَنْتَ يَا صَدِيقِي!', transliteration: 'Aḥsanta yā ṣadīqī!', meaning: 'Bagus sekali, sahabatku!' },
    { arabic: 'رَائِعٌ جِدًّا!', transliteration: 'Rā’i‘un jiddan!', meaning: 'Luar biasa keren!' },
    { arabic: 'استَمِرَّ فِي التَّعَلُّمِ!', transliteration: 'Istamirra fī at-ta‘allumi!', meaning: 'Teruslah semangat belajar!' },
  ],
  kareem: [
    { arabic: 'مُمْتَازٌ!', transliteration: 'Mumtāzun!', meaning: 'Istimewa / Sempurna!' },
    { arabic: 'أَنْتَ ذَكِيٌّ جِدًّا!', transliteration: 'Anta dhakiyyun jiddan!', meaning: 'Kamu sangat cerdas!' },
    { arabic: 'هَيَّا نَفْتَحْ البَابَ!', transliteration: 'Hayyā naftaḥ al-bāba!', meaning: 'Ayo kita buka gerbangnya!' },
  ],
  shameem: [
    { arabic: 'عَمَلٌ رَائِعٌ!', transliteration: '‘Amalun rā’i‘un!', meaning: 'Kerja yang hebat!' },
    { arabic: 'انْظُرْ بِعِنَايَةٍ!', transliteration: 'Unẓur bi-‘ināyatin!', meaning: 'Perhatikan dengan teliti!' },
    { arabic: 'أَحْسَنْتَ!', transliteration: 'Aḥsanta!', meaning: 'Bagus sekali!' },
  ],
  fox: [
    { arabic: 'أَحْسَنْتَ!', transliteration: 'Aḥsanta!', meaning: 'Bagus sekali!' },
    { arabic: 'هَيَّا بِنَا!', transliteration: 'Hayyā binā!', meaning: 'Ayo kita lanjut!' },
    { arabic: 'مُمْتَازٌ!', transliteration: 'Mumtāzun!', meaning: 'Luar biasa!' },
  ],
  wiseOwl: [
    { arabic: 'بَارَكَ اللهُ فِيكَ!', transliteration: 'Bārakallāhu fīka!', meaning: 'Semoga Allah memberkahimu!' },
    { arabic: 'مَا شَاءَ اللهُ!', transliteration: 'Mā syā’allāh!', meaning: 'Sungguh mengagumkan!' },
    { arabic: 'قِرَاءَةٌ جَيِّدَةٌ!', transliteration: 'Qirā’atun jayyidatun!', meaning: 'Bacaan yang bagus!' },
  ],
  wingedCat: [
    { arabic: 'هَيَّا نَطِيرُ!', transliteration: 'Hayyā naṭīru!', meaning: 'Ayo kita terbang tinggi!' },
    { arabic: 'جَمِيلٌ جِدًّا!', transliteration: 'Jamīlun jiddan!', meaning: 'Sangat indah!' },
    { arabic: 'مُبْدِعٌ!', transliteration: 'Mubdi‘un!', meaning: 'Kreatif & hebat!' },
  ],
  crystalChameleon: [
    { arabic: 'لَمَعَانٌ رَائِعٌ!', transliteration: 'Lama‘ānun rā’i‘un!', meaning: 'Kilauan yang luar biasa!' },
    { arabic: 'أَنْتَ نَجْمٌ!', transliteration: 'Anta najmun!', meaning: 'Kamu adalah bintang!' },
    { arabic: 'مُوَفَّقٌ!', transliteration: 'Muwaffaqun!', meaning: 'Semoga berhasil!' },
  ],
};

export interface QuickChatPhrase {
  id: string;
  arabic: string;
  transliteration: string;
  meaning: string;
  animStyle: 'jump' | 'nod' | 'sparkle';
  replies: Record<'aisyah' | 'kareem' | 'shameem', ArabicCheerPhrase>;
}

export const QUICK_CHAT_PHRASES: QuickChatPhrase[] = [
  {
    id: 'salam',
    arabic: 'السَّلَامُ عَلَيْكُمْ!',
    transliteration: 'As-salāmu ‘alaykum!',
    meaning: 'Salam sejahtera!',
    animStyle: 'nod',
    replies: {
      aisyah: {
        arabic: 'وَعَلَيْكُمُ السَّلَامُ يَا صَدِيقِي!',
        transliteration: 'Wa ‘alaykumus-salāmu yā ṣadīqī!',
        meaning: 'Salam sejahtera juga, sahabatku!',
      },
      kareem: {
        arabic: 'وَعَلَيْكُمُ السَّلَامُ، أَهْلًا بِكَ!',
        transliteration: 'Wa ‘alaykumus-salāmu, ahlan bika!',
        meaning: 'Wa‘alaikumussalam, selamat datang!',
      },
      shameem: {
        arabic: 'وَعَلَيْكُمُ السَّلَامُ، مَرْحَبًا!',
        transliteration: 'Wa ‘alaykumus-salāmu, marḥaban!',
        meaning: 'Wa‘alaikumussalam, halo penjelajah!',
      },
    },
  },
  {
    id: 'how-are-you',
    arabic: 'كَيْفَ حَالُكَ؟',
    transliteration: 'Kayfa ḥāluka?',
    meaning: 'Apa kabarmu?',
    animStyle: 'jump',
    replies: {
      aisyah: {
        arabic: 'بِخَيْرٍ، البَلُّورَةُ تَتَأَلَّقُ!',
        transliteration: 'Bikhayrin, al-ballūratu tata’allaqu!',
        meaning: 'Baik sekali, bola kristalku bersinar terang!',
      },
      kareem: {
        arabic: 'بِخَيْرٍ وَالحَمْدُ لِلّٰهِ!',
        transliteration: 'Bikhayrin wal-ḥamdulillāh!',
        meaning: 'Kabar baik, alhamdulillah penuh semangat!',
      },
      shameem: {
        arabic: 'أَنَا مُتَحَمِّسٌ جِدًّا!',
        transliteration: 'Anā mutaḥammisun jiddan!',
        meaning: 'Aku sangat bersemangat meneliti!',
      },
    },
  },
  {
    id: 'ready',
    arabic: 'أَنَا مُسْتَعِدٌّ!',
    transliteration: 'Anā musta‘iddun!',
    meaning: 'Aku siap!',
    animStyle: 'jump',
    replies: {
      aisyah: {
        arabic: 'رَائِعٌ! هَيَّا نَكْتَشِفُ السِّرَّ!',
        transliteration: 'Rā’i‘un! Hayyā naktasyifu as-sirra!',
        meaning: 'Luar biasa! Ayo kita ungkap rahasianya!',
      },
      kareem: {
        arabic: 'مُمْتَازٌ! لِنَفْتَحِ المَخْطُوطَةَ!',
        transliteration: 'Mumtāzun! Linaftaḥi al-makhṭūṭata!',
        meaning: 'Sempurna! Mari kita buka gulungannya!',
      },
      shameem: {
        arabic: 'هَيَّا بِنَا مَعَ المِصْبَاحِ!',
        transliteration: 'Hayyā binā ma‘a al-miṣbāḥi!',
        meaning: 'Ayo maju bersama cahaya lentera!',
      },
    },
  },
  {
    id: 'thanks',
    arabic: 'شُكْرًا جَزِيلًا!',
    transliteration: 'Syukran jazīlan!',
    meaning: 'Terima kasih banyak!',
    animStyle: 'sparkle',
    replies: {
      aisyah: {
        arabic: 'عَفْوًا، نُورُ العِلْمِ يُضِيئُنَا!',
        transliteration: '‘Afwan, nūru al-‘ilmi yuḍī’unā!',
        meaning: 'Sama-sama, cahaya ilmu menerangi kita!',
      },
      kareem: {
        arabic: 'عَفْوًا يَا بَطَلُ!',
        transliteration: '‘Afwan yā baṭalu!',
        meaning: 'Sama-sama, wahai pahlawan cendekia!',
      },
      shameem: {
        arabic: 'دَائِمًا فِي خِدْمَتِكَ!',
        transliteration: 'Dā’iman fī khidmatika!',
        meaning: 'Dengan senang hati selalu membantumu!',
      },
    },
  },
];

export const WORLD_LEVELS: WorldLevel[] = [
  {
    id: 1,
    title: 'Istana Malam & Karpet Terbang',
    arabicTitle: 'قَصْرُ اللَّيْلِ وَالبِسَاطُ الطَّائِرُ',
    subtitle: 'Dunia 1 · Kosakata Istana & Bintang',
    description:
      'Menembus langit berbintang di atas kubah biru istana kuno. Temukan kata benda ajaib yang disorot lentera Shameem dan buka gerbang balkon bulan.',
    backgroundAssetKey: 'level1Bg',
    themeAccent: '#F59E0B',
    badgeId: 'badge-palace',
    cinematicHook: {
      guideId: 'shameem',
      arabicHook: 'نَبْدَأُ رِحْلَةَ القَصْرِ!',
      storyHook:
        'Malam menyelimuti menara biru istana. Di teras bulan yang sunyi, karpet terbang berkilau menunggu penjelajah yang mampu menyingkap kosakata di balik cahaya bintang.',
    },
    challenges: [
      {
        id: 'l1-q1',
        type: 'lantern_vocab',
        speaker: 'shameem',
        stageBadge: 'Sorotan Lentera Shameem',
        lanternTargetLabel: 'Benda Melayang di Balkon Istana',
        storyIntro:
          'Lentera Shameem menyinari sebuah permadani bercorak emas yang melayang perlahan di tepi teras istana malam.',
        questionPrompt: 'Apakah bahasa Arab yang tepat untuk benda yang disorot lentera Shameem tersebut?',
        arabicPrompt: 'مَا اسْمُ هٰذَا الشَّيْءِ؟',
        transliteration: 'Mā ismu hādhā asy-syay’i?',
        crystalHint:
          'Bola Kristal Aisyah berkilau: "Bisāṭun" berarti permadani/karpet, dan "Ṭā’irun" berarti terbang!',
        masteryNote: 'بِسَاطٌ طَائِرٌ (Bisāṭun ṭā’irun) artinya Karpet Terbang.',
        rewardCoins: 50,
        options: [
          {
            id: 'opt-1',
            arabic: 'بِسَاطٌ طَائِرٌ',
            transliteration: 'Bisāṭun ṭā’irun',
            meaning: 'Karpet terbang',
          },
          {
            id: 'opt-2',
            arabic: 'مِصْبَاحٌ ذَهَبِيٌّ',
            transliteration: 'Miṣbāḥun dhahabiyyun',
            meaning: 'Lentera emas',
          },
          {
            id: 'opt-3',
            arabic: 'قَصْرٌ كَبِيرٌ',
            transliteration: 'Qaṣrun kabīrun',
            meaning: 'Istana besar',
          },
          {
            id: 'opt-4',
            arabic: 'نَجْمٌ سَاطِعٌ',
            transliteration: 'Najmun sāṭi‘un',
            meaning: 'Bintang terang',
          },
        ],
        correctOptionId: 'opt-1',
      },
      {
        id: 'l1-q2',
        type: 'scroll_arrange',
        speaker: 'kareem',
        stageBadge: 'Gulungan Perkamen Kareem',
        storyIntro:
          'Kareem membuka segel gulungan yang terukir di pagar marmer. Potongan kata Arabnya teracak oleh angin malam.',
        questionPrompt:
          'Susunlah potongan kata Arab di bawah ini dari kanan ke kiri menjadi kalimat: "Aku melihat bulan yang bercahaya".',
        arabicPrompt: 'أَنَا أَرَى القَمَرَ المُنِيرَ',
        transliteration: 'Anā arā al-qamara al-munīra',
        crystalHint:
          'Bola Kristal Aisyah membisikkan urutan: "Anā" (Aku) → "Arā" (melihat) → "Al-Qamara" (bulan) → "Al-Munīra" (yang bercahaya).',
        masteryNote:
          'Susunan tepat: أَنَا أَرَى القَمَرَ المُنِيرَ — Kalimat nominal/verbal sederhana dengan objek (maf‘ūl bih) berharakat fathah.',
        rewardCoins: 100,
        orderedFragments: ['أَنَا', 'أَرَى', 'القَمَرَ', 'المُنِيرَ'],
        scrambledFragments: ['القَمَرَ', 'أَنَا', 'المُنِيرَ', 'أَرَى'],
        expectedTranslation: 'Aku melihat bulan yang bercahaya',
      },
      {
        id: 'l1-q3',
        type: 'lantern_vocab',
        speaker: 'shameem',
        stageBadge: 'Sorotan Lentera Shameem',
        lanternTargetLabel: 'Pintu Utama Berukir Emas',
        storyIntro:
          'Di ujung koridor istana, cahaya hangat lentera Shameem jatuh tepat pada pintu lengkung raksasa berukir kaligrafi.',
        questionPrompt: 'Manakah ungkapan bahasa Arab yang berarti "Gerbang Istana"?',
        arabicPrompt: 'بَابُ القَصْرِ',
        transliteration: 'Bābu al-qaṣri',
        crystalHint:
          'Bola Kristal Aisyah memperlihatkan kata "Bāb" yang artinya pintu/gerbang, digabungkan dengan "Al-Qaṣr" (Istana).',
        masteryNote: 'بَابُ القَصْرِ (Bābu al-qaṣri) adalah gabungan dua kata (iḍāfah) yang berarti Gerbang Istana.',
        rewardCoins: 50,
        options: [
          {
            id: 'opt-1',
            arabic: 'نَافِذَةُ اللَّيْلِ',
            transliteration: 'Nāfidhatu al-layli',
            meaning: 'Jendela malam',
          },
          {
            id: 'opt-2',
            arabic: 'بَابُ القَصْرِ',
            transliteration: 'Bābu al-qaṣri',
            meaning: 'Gerbang istana',
          },
          {
            id: 'opt-3',
            arabic: 'سَمَاءُ النُّجُومِ',
            transliteration: 'Samā’u an-nujūmi',
            meaning: 'Langit berbintang',
          },
          {
            id: 'opt-4',
            arabic: 'حَدِيقَةُ الوَرْدِ',
            transliteration: 'Ḥadīqatu al-wardi',
            meaning: 'Taman mawar',
          },
        ],
        correctOptionId: 'opt-2',
      },
      {
        id: 'l1-q4',
        type: 'dialogue_choice',
        speaker: 'aisyah',
        stageBadge: 'Dialog Interaktif Tim',
        storyIntro:
          'Bola Kristal Aisyah mendeteksi kunci emas tersembunyi sebelum karpet terbang lepas landas menuju perpustakaan.',
        questionPrompt: 'Aisyah bertanya dalam bahasa Arab: "Di manakah kunci emas itu?" Pilih jawaban Shameem yang tepat!',
        arabicPrompt: 'أَيْنَ المِفْتَاحُ الذَّهَبِيُّ؟',
        transliteration: 'Ayna al-miftāḥu adh-dhahabiyyu?',
        crystalHint:
          'Aisyah menyorot karpet: cari kalimat yang mengandung kata "فَوْقَ" (di atas) dan "البِسَاطِ" (karpet).',
        masteryNote: 'المِفْتَاحُ فَوْقَ البِسَاطِ artinya "Kunci itu berada di atas karpet".',
        rewardCoins: 100,
        options: [
          {
            id: 'opt-1',
            arabic: 'المِفْتَاحُ فَوْقَ البِسَاطِ',
            transliteration: 'Al-miftāḥu fawqa al-bisāṭi',
            meaning: 'Kunci itu berada di atas karpet',
          },
          {
            id: 'opt-2',
            arabic: 'أَنَا أُحِبُّ النُّجُومَ',
            transliteration: 'Anā uḥibbu an-nujūma',
            meaning: 'Aku menyukai bintang-bintang',
          },
          {
            id: 'opt-3',
            arabic: 'اللَّيْلُ جَمِيلٌ جِدًّا',
            transliteration: 'Al-laylu jamīlun jiddan',
            meaning: 'Malam ini sangat indah',
          },
        ],
        correctOptionId: 'opt-1',
      },
    ],
  },
  {
    id: 2,
    title: 'Perpustakaan Rune Kuno',
    arabicTitle: 'مَكْتَبَةُ الرُّمُوزِ القَدِيمَةِ',
    subtitle: 'Dunia 2 · Kosakata Ilmu & Naskah',
    description:
      'Rak-rak kayu tinggi dan rune bercahaya mengelilingi ruangan batu tua. Bantu Kareem memecahkan kode naskah dan kenali benda-benda di meja belajar.',
    backgroundAssetKey: 'level2Bg',
    themeAccent: '#A855F7',
    badgeId: 'badge-library',
    cinematicHook: {
      guideId: 'kareem',
      arabicHook: 'العِلْمُ نُورٌ فِي الظَّلَامِ!',
      storyHook:
        'Di balik gerbang batu yang tertutup rapat, gulungan perkamen berpendar ungu menjaga ilmu kuno. Rangkai setiap kata Arab dengan cermat untuk membukanya.',
    },
    challenges: [
      {
        id: 'l2-q1',
        type: 'lantern_vocab',
        speaker: 'shameem',
        stageBadge: 'Sorotan Lentera Shameem',
        lanternTargetLabel: 'Rak Tengah Perpustakaan',
        storyIntro:
          'Lentera Shameem menyoroti sebuah jilid tebal berdebu yang mengeluarkan kilauan ungu tipis di rak ketiga.',
        questionPrompt: 'Pilih kata Arab yang berarti "Buku Kuno" sesuai benda yang disorot Shameem!',
        arabicPrompt: 'كِتَابٌ قَدِيمٌ',
        transliteration: 'Kitābun qadīmun',
        crystalHint:
          'Bola Kristal Aisyah menunjukkan: "Kitābun" adalah buku, sedangkan "Qadīmun" berarti tua atau kuno.',
        masteryNote: 'كِتَابٌ قَدِيمٌ (Kitābun qadīmun) — Kata sifat (na‘at) selalu mengikuti jenis kata bendanya.',
        rewardCoins: 50,
        options: [
          {
            id: 'opt-1',
            arabic: 'مَكْتَبٌ خَشَبِيٌّ',
            transliteration: 'Maktabun khasyabiyyun',
            meaning: 'Meja kayu',
          },
          {
            id: 'opt-2',
            arabic: 'كِتَابٌ قَدِيمٌ',
            transliteration: 'Kitābun qadīmun',
            meaning: 'Buku kuno',
          },
          {
            id: 'opt-3',
            arabic: 'شَمْعَةٌ مُضِيئَةٌ',
            transliteration: 'Syam‘atun muḍī’atun',
            meaning: 'Lilin menyala',
          },
          {
            id: 'opt-4',
            arabic: 'سَاعَةٌ رَمْلِيَّةٌ',
            transliteration: 'Sā‘atun ramliyyatun',
            meaning: 'Jam pasir',
          },
        ],
        correctOptionId: 'opt-2',
      },
      {
        id: 'l2-q2',
        type: 'scroll_arrange',
        speaker: 'kareem',
        stageBadge: 'Gulungan Perkamen Kareem',
        storyIntro:
          'Sebuah pilar batu berukir rune menghadang jalan. Kareem harus membacakan mantra pembuka dari gulungannya.',
        questionPrompt:
          'Rangkailah kata-kata Arab berikut menjadi kalimat: "Surat ini membuka pintu".',
        arabicPrompt: 'هٰذِهِ الرِّسَالَةُ تَفْتَحُ البَابَ',
        transliteration: 'Hādhihi ar-risālatu taftaḥu al-bāba',
        crystalHint:
          'Urutannya: "Hādhihi" (Ini, muannats) → "Ar-Risālatu" (surat/pesan) → "Taftaḥu" (membuka) → "Al-Bāba" (pintu).',
        masteryNote:
          'هٰذِهِ الرِّسَالَةُ تَفْتَحُ البَابَ — Kata tunjuk هٰذِهِ digunakan karena الرِّسَالَةُ berakhiran tā’ marbūṭah (ـة).',
        rewardCoins: 100,
        orderedFragments: ['هٰذِهِ', 'الرِّسَالَةُ', 'تَفْتَحُ', 'البَابَ'],
        scrambledFragments: ['تَفْتَحُ', 'البَابَ', 'هٰذِهِ', 'الرِّسَالَةُ'],
        expectedTranslation: 'Surat ini membuka pintu',
      },
      {
        id: 'l2-q3',
        type: 'lantern_vocab',
        speaker: 'shameem',
        stageBadge: 'Sorotan Lentera Shameem',
        lanternTargetLabel: 'Meja Penulis Naskah',
        storyIntro:
          'Di sudut perpustakaan, lentera Shameem menyinari alat tulis bulu angsa di samping botol kaca berisi tinta gelap.',
        questionPrompt: 'Apakah arti dari frasa Arab yang bercahaya di meja tersebut?',
        arabicPrompt: 'قَلَمٌ وَمِحْبَرَةٌ',
        transliteration: 'Qalamun wa miḥbaratun',
        crystalHint:
          'Bola Kristal Aisyah berbisik: "Qalamun" sangat akrab terdengar seperti kata pena, dan "Miḥbaratun" berasal dari kata ḥibr (tinta).',
        masteryNote: 'قَلَمٌ وَمِحْبَرَةٌ berarti "Pena dan tempat tinta".',
        rewardCoins: 50,
        options: [
          {
            id: 'opt-1',
            arabic: 'وَرَقَةٌ وَمِقَصٌّ',
            transliteration: 'Waraqatun wa miqaṣṣun',
            meaning: 'Kertas dan gunting',
          },
          {
            id: 'opt-2',
            arabic: 'كُرْسِيٌّ وَمِصْبَاحٌ',
            transliteration: 'Kursiyyun wa miṣbāḥun',
            meaning: 'Kursi dan lampu',
          },
          {
            id: 'opt-3',
            arabic: 'قَلَمٌ وَمِحْبَرَةٌ',
            transliteration: 'Qalamun wa miḥbaratun',
            meaning: 'Pena dan tempat tinta',
          },
          {
            id: 'opt-4',
            arabic: 'حَقِيبَةٌ وَمِفْتَاحٌ',
            transliteration: 'Ḥaqībatun wa miftāḥun',
            meaning: 'Tas dan kunci',
          },
        ],
        correctOptionId: 'opt-3',
      },
      {
        id: 'l2-q4',
        type: 'dialogue_choice',
        speaker: 'kareem',
        stageBadge: 'Dialog Interaktif Tim',
        storyIntro:
          'Kareem menemukan naskah kuno tentang hutan bercahaya dan mengajak Aisyah membacanya bersama.',
        questionPrompt: 'Kareem berkata: "Apakah kita baca manuskrip ini bersama?" Pilih jawaban Aisyah yang paling sesuai!',
        arabicPrompt: 'هَلْ نَقْرَأُ المَخْطُوطَةَ مَعًا؟',
        transliteration: 'Hal naqra’u al-makhṭūṭata ma‘an?',
        crystalHint:
          'Pertanyaan "Hal..." (Apakah...) dijawab dengan "Na‘am" (Ya) yang mengajak membaca dengan tenang.',
        masteryNote: 'نَعَمْ، هَيَّا نَقْرَأُهَا بِهُدُوءٍ artinya "Ya, mari kita membacanya dengan tenang".',
        rewardCoins: 100,
        options: [
          {
            id: 'opt-1',
            arabic: 'نَعَمْ، هَيَّا نَقْرَأُهَا بِهُدُوءٍ',
            transliteration: 'Na‘am, hayyā naqra’uhā bihudū’in',
            meaning: 'Ya, mari kita membacanya dengan tenang',
          },
          {
            id: 'opt-2',
            arabic: 'هٰذَا بَيْتِي الجَدِيدُ',
            transliteration: 'Hādhā baytī al-jadīdu',
            meaning: 'Ini adalah rumah baruku',
          },
          {
            id: 'opt-3',
            arabic: 'أُرِيدُ كُوبَ مَاءٍ',
            transliteration: 'Urīdu kūba mā’in',
            meaning: 'Aku ingin segelas air',
          },
        ],
        correctOptionId: 'opt-1',
      },
    ],
  },
  {
    id: 3,
    title: 'Hutan Kupu-Kupu Bercahaya',
    arabicTitle: 'غَابَةُ الفَرَاشَاتِ المُضِيئَةِ',
    subtitle: 'Dunia 3 · Kosakata Alam & Cahaya',
    description:
      'Lorong pepohonan rimbun dipenuhi kupu-kupu emas dan ungu yang menuntun langkah tim menuju rahasia terakhir malam ini.',
    backgroundAssetKey: 'level3Bg',
    themeAccent: '#10B981',
    badgeId: 'badge-forest',
    cinematicHook: {
      guideId: 'aisyah',
      arabicHook: 'اِتْبَعْ نُورَ الفَرَاشَاتِ!',
      storyHook:
        'Kupu-kupu emas berterbangan menuntun langkah menuju inti rahasia malam. Dengarkan sapaan cahaya di hutan ajaib untuk meraih bintang terakhir kerajaan.',
    },
    challenges: [
      {
        id: 'l3-q1',
        type: 'lantern_vocab',
        speaker: 'shameem',
        stageBadge: 'Sorotan Lentera Shameem',
        lanternTargetLabel: 'Makhluk Bersayap di Jalan Setapak',
        storyIntro:
          'Najm si Rubah melompat riang mengejar kepakan sayap lembut yang berpendar keemasan di depan lentera Shameem.',
        questionPrompt: 'Apakah bahasa Arab yang tepat untuk "Kupu-kupu yang bercahaya"?',
        arabicPrompt: 'فَرَاشَةٌ مُضِيئَةٌ',
        transliteration: 'Farāshatun muḍī’atun',
        crystalHint:
          'Bola Kristal Aisyah menyala terang: "Farāshatun" artinya kupu-kupu, dan "Muḍī’atun" berarti bercahaya.',
        masteryNote: 'فَرَاشَةٌ مُضِيئَةٌ (Farāshatun muḍī’atun) artinya Kupu-kupu yang bercahaya.',
        rewardCoins: 50,
        options: [
          {
            id: 'opt-1',
            arabic: 'شَجَرَةٌ عَالِيَةٌ',
            transliteration: 'Syajaratun ‘āliyatun',
            meaning: 'Pohon yang tinggi',
          },
          {
            id: 'opt-2',
            arabic: 'نَهْرٌ صَافٍ',
            transliteration: 'Nahrun ṣāfin',
            meaning: 'Sungai yang jernih',
          },
          {
            id: 'opt-3',
            arabic: 'فَرَاشَةٌ مُضِيئَةٌ',
            transliteration: 'Farāshatun muḍī’atun',
            meaning: 'Kupu-kupu yang bercahaya',
          },
          {
            id: 'opt-4',
            arabic: 'غَابَةٌ كَثِيفَةٌ',
            transliteration: 'Ghābatun kathīfatun',
            meaning: 'Hutan yang lebat',
          },
        ],
        correctOptionId: 'opt-3',
      },
      {
        id: 'l3-q2',
        type: 'scroll_arrange',
        speaker: 'kareem',
        stageBadge: 'Gulungan Perkamen Kareem',
        storyIntro:
          'Di gerbang akar pohon raksasa, Kareem menemukan tulisan bercahaya emas yang menjadi petunjuk jalan pulang.',
        questionPrompt:
          'Susunlah potongan kata Arab berikut menjadi kalimat: "Cahaya membimbing jalan kita malam ini".',
        arabicPrompt: 'النُّورُ يَهْدِي طَرِيقَنَا اللَّيْلَةَ',
        transliteration: 'An-nūru yahdī ṭarīqanā al-laylata',
        crystalHint:
          'Urutan makna: "An-Nūru" (Cahaya) → "Yahdī" (membimbing) → "Ṭarīqanā" (jalan kita) → "Al-Laylata" (malam ini).',
        masteryNote:
          'النُّورُ يَهْدِي طَرِيقَنَا اللَّيْلَةَ — Akhiran "-nā" (ـنَا) pada طَرِيقَنَا bermakna kepemilikan "kita/kami".',
        rewardCoins: 100,
        orderedFragments: ['النُّورُ', 'يَهْدِي', 'طَرِيقَنَا', 'اللَّيْلَةَ'],
        scrambledFragments: ['طَرِيقَنَا', 'اللَّيْلَةَ', 'النُّورُ', 'يَهْدِي'],
        expectedTranslation: 'Cahaya membimbing jalan kita malam ini',
      },
      {
        id: 'l3-q3',
        type: 'lantern_vocab',
        speaker: 'shameem',
        stageBadge: 'Sorotan Lentera Shameem',
        lanternTargetLabel: 'Rumpun Bunga di Sisi Kiri Jalan',
        storyIntro:
          'Shameem menundukkan lenteranya ke tepi jalan setapak yang dipenuhi kelopak bunga berwarna ungu lembut.',
        questionPrompt: 'Pilih kata Arab yang sesuai untuk "Bunga berwarna ungu"!',
        arabicPrompt: 'زَهْرَةٌ بَنَفْسَجِيَّةٌ',
        transliteration: 'Zahratun banafsajiyyatun',
        crystalHint:
          'Bola Kristal Aisyah: "Zahratun" artinya bunga, dan warna ungu (violet) dalam bahasa Arab adalah "Banafsajiyyatun".',
        masteryNote: 'زَهْرَةٌ بَنَفْسَجِيَّةٌ (Zahratun banafsajiyyatun) artinya Bunga ungu.',
        rewardCoins: 50,
        options: [
          {
            id: 'opt-1',
            arabic: 'زَهْرَةٌ بَنَفْسَجِيَّةٌ',
            transliteration: 'Zahratun banafsajiyyatun',
            meaning: 'Bunga ungu',
          },
          {
            id: 'opt-2',
            arabic: 'وَرَقَةٌ خَضْرَاءُ',
            transliteration: 'Waraqatun khaḍrā’u',
            meaning: 'Daun hijau',
          },
          {
            id: 'opt-3',
            arabic: 'طَرِيقٌ طَوِيلٌ',
            transliteration: 'Ṭarīqun ṭawīlun',
            meaning: 'Jalan yang panjang',
          },
          {
            id: 'opt-4',
            arabic: 'ثَمَرَةٌ حُلْوَةٌ',
            transliteration: 'Thamaratun ḥulwatun',
            meaning: 'Buah yang manis',
          },
        ],
        correctOptionId: 'opt-1',
      },
      {
        id: 'l3-q4',
        type: 'dialogue_choice',
        speaker: 'shameem',
        stageBadge: 'Dialog Interaktif Tim',
        storyIntro:
          'Seluruh misteri terpecahkan! Shameem tersenyum lega memandang Aisyah, Kareem, dan Najm di ujung hutan cahaya.',
        questionPrompt: 'Shameem berkata: "Terima kasih semuanya, wahai sahabat-sahabatku!" Bagaimana balasan yang hangat?',
        arabicPrompt: 'شُكْرًا لَكُمْ يَا أَصْدِقَائِي!',
        transliteration: 'Syukran lakum yā aṣdiqā’ī!',
        crystalHint:
          'Ungkapan "Syukran" (terima kasih) paling tepat dibalas dengan "‘Afwan" (sama-sama)!',
        masteryNote: 'عَفْوًا، نَحْنُ فَرِيقٌ وَاحِدٌ! artinya "Sama-sama, kita adalah satu tim!".',
        rewardCoins: 100,
        options: [
          {
            id: 'opt-1',
            arabic: 'صَبَاحُ الخَيْرِ يَا أُسْتَاذُ',
            transliteration: 'Ṣabāḥu al-khayri yā ustādhu',
            meaning: 'Selamat pagi, wahai guru',
          },
          {
            id: 'opt-2',
            arabic: 'عَفْوًا، نَحْنُ فَرِيقٌ وَاحِدٌ!',
            transliteration: '‘Afwan, naḥnu farīqun wāḥidun!',
            meaning: 'Sama-sama, kita adalah satu tim!',
          },
          {
            id: 'opt-3',
            arabic: 'مَا اسْمُ هٰذِهِ المَدِينَةِ؟',
            transliteration: 'Mā ismu hādhihi al-madīnati?',
            meaning: 'Apa nama kota ini?',
          },
        ],
        correctOptionId: 'opt-2',
      },
    ],
  },
];

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: 'badge-palace',
    title: 'Penjelajah Istana Malam',
    arabicTitle: 'مُسْتَكْشِفُ القَصْرِ',
    description: 'Menyelesaikan seluruh misteri di Dunia 1: Istana Malam & Karpet Terbang.',
    requirementLabel: 'Selesaikan Level 1',
    iconType: 'palace',
  },
  {
    id: 'badge-library',
    title: 'Penjaga Rune Kuno',
    arabicTitle: 'حَارِسُ الرُّمُوزِ',
    description: 'Berhasil memecahkan kode naskah di Dunia 2: Perpustakaan Rune Kuno.',
    requirementLabel: 'Selesaikan Level 2',
    iconType: 'library',
  },
  {
    id: 'badge-forest',
    title: 'Sahabat Kupu-Kupu Cahaya',
    arabicTitle: 'صَدِيقُ الفَرَاشَاتِ',
    description: 'Menembus lorong cahaya di Dunia 3: Hutan Kupu-Kupu Bercahaya.',
    requirementLabel: 'Selesaikan Level 3',
    iconType: 'forest',
  },
  {
    id: 'badge-lantern',
    title: 'Mata Lentera Shameem',
    arabicTitle: 'نُورُ المِصْبَاحِ',
    description: 'Menjawab benar minimal 4 tantangan sorotan lentera kosakata Arab.',
    requirementLabel: '4 Misi Lentera Benar',
    iconType: 'lantern',
  },
  {
    id: 'badge-scroll',
    title: 'Ahli Gulungan Kareem',
    arabicTitle: 'خَبِيرُ المَخْطُوطَاتِ',
    description: 'Berhasil menyusun 3 kalimat Arab di gulungan perkamen untuk membuka gerbang.',
    requirementLabel: '3 Misi Gulungan Benar',
    iconType: 'scroll',
  },
  {
    id: 'badge-stars',
    title: 'Bintang Najm Sempurna',
    arabicTitle: 'النَّجْمُ الكَامِلُ',
    description: 'Mengumpulkan total 9 bintang penuh di seluruh dunia petualangan.',
    requirementLabel: 'Raih 9 / 9 Bintang',
    iconType: 'stars',
  },
];

export function getChallengeLearningMeta(challengeId: string): {
  levelId: number;
  challengeType: 'lantern_vocab' | 'scroll_arrange' | 'dialogue_choice';
  arabicTerm: string;
  wordsCount: number;
} {
  for (const level of WORLD_LEVELS) {
    const found = level.challenges.find((c) => c.id === challengeId);
    if (found) {
      const correctOption = found.options?.find(
        (opt) => opt.id === found.correctOptionId
      );
      const arabicTerm =
        found.type === 'scroll_arrange'
          ? found.arabicPrompt
          : correctOption?.arabic || found.arabicPrompt;
      const tokenCount = arabicTerm
        .trim()
        .split(/\s+/)
        .filter(Boolean).length;
      return {
        levelId: level.id,
        challengeType: found.type,
        arabicTerm,
        wordsCount: Math.min(10, Math.max(1, tokenCount)),
      };
    }
  }

  return {
    levelId: 1,
    challengeType: 'lantern_vocab',
    arabicTerm: 'كَلِمَةٌ',
    wordsCount: 1,
  };
}
