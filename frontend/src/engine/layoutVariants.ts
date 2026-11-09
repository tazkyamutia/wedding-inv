import { ThemeDefinition } from '../themes/types';

export type AdatSubtype =
  | 'jawa'
  | 'sunda'
  | 'minang'
  | 'batak'
  | 'aceh'
  | 'bali'
  | 'betawi'
  | 'melayu'
  | 'bugis'
  | 'palembang'
  | 'lampung'
  | 'nusantara';

export function getAdatSubtype(theme: ThemeDefinition): AdatSubtype {
  const s = (theme.slug || '').toLowerCase();
  const n = (theme.nama || '').toLowerCase();

  if (s.includes('jawa') || n.includes('jawa')) return 'jawa';
  if (s.includes('sunda') || n.includes('sunda')) return 'sunda';
  if (s.includes('minang') || n.includes('minang') || s.includes('gadang')) return 'minang';
  if (s.includes('batak') || n.includes('batak') || s.includes('ulos')) return 'batak';
  if (s.includes('aceh') || n.includes('aceh') || s.includes('serambi')) return 'aceh';
  if (s.includes('bali') || n.includes('bali') || s.includes('pura')) return 'bali';
  if (s.includes('betawi') || n.includes('betawi')) return 'betawi';
  if (s.includes('melayu') || s.includes('riau') || n.includes('melayu')) return 'melayu';
  if (s.includes('bugis') || s.includes('makassar') || n.includes('bugis')) return 'bugis';
  if (s.includes('palembang') || n.includes('palembang') || s.includes('sriwijaya')) return 'palembang';
  if (s.includes('lampung') || n.includes('lampung') || s.includes('tapis')) return 'lampung';

  return 'nusantara';
}

export interface CoupleCulturalLabels {
  wanita: string;
  pria: string;
  badgeWanita?: string;
  badgePria?: string;
  sectionTitle?: string;
}

export function getCoupleCulturalLabels(theme: ThemeDefinition): CoupleCulturalLabels {
  const kat = theme.kategori;
  const adat = getAdatSubtype(theme);

  if (kat === 'Adat Nusantara') {
    switch (adat) {
      case 'jawa':
        return {
          wanita: 'Mempelai Putri',
          pria: 'Mempelai Putra',
          badgeWanita: 'Putri Keraton',
          badgePria: 'Ksatria Jawa',
          sectionTitle: 'Dhaup Penganten',
        };
      case 'sunda':
        return {
          wanita: 'Panganten Istri',
          pria: 'Panganten Pameget',
          badgeWanita: 'Mojang Priangan',
          badgePria: 'Jajaka Priangan',
          sectionTitle: 'Walimatun Nikah Sunda',
        };
      case 'minang':
        return {
          wanita: 'Anak Daro',
          pria: 'Marapulai',
          badgeWanita: 'Puti Minang',
          badgePria: 'Sutan Rajo',
          sectionTitle: 'Baralek Gadang Minangkabau',
        };
      case 'batak':
        return {
          wanita: 'Oroan (Boru)',
          pria: 'Pangoli (Doli)',
          badgeWanita: 'Boru Ni Raja',
          badgePria: 'Anak Ni Raja',
          sectionTitle: 'Pesta Unjuk Batak',
        };
      case 'bali':
        return {
          wanita: 'Pradana',
          pria: 'Purusa',
          badgeWanita: 'Putri Kencana',
          badgePria: 'Ksatria Dewata',
          sectionTitle: 'Pawiwahan Adat Bali',
        };
      case 'aceh':
        return {
          wanita: 'Dara Baro',
          pria: 'Linto Baro',
          badgeWanita: 'Putroe Keumala',
          badgePria: 'Ampon Muda',
          sectionTitle: 'Adat Tueng Dara Baro',
        };
      case 'betawi':
        return {
          wanita: 'None Mantu',
          pria: 'Abang Mantu',
          badgeWanita: 'None Cantik',
          badgePria: 'Abang Jago',
          sectionTitle: 'Hajatan Mantu Betawi',
        };
      case 'melayu':
        return {
          wanita: 'Pengantin Dara',
          pria: 'Pengantin Teruna',
          badgeWanita: 'Cik Puan',
          badgePria: 'Tengku Muda',
          sectionTitle: 'Tepak Sirih Melayu',
        };
      case 'bugis':
        return {
          wanita: 'Bunting Baine',
          pria: 'Bunting Burane',
          badgeWanita: 'Ana\' Dara Bugis',
          badgePria: 'Kallolo Malebbi',
          sectionTitle: 'Mappabotting Adat Bugis',
        };
      case 'palembang':
        return {
          wanita: 'Pengantin Putri',
          pria: 'Pengantin Pria',
          badgeWanita: 'Putri Sriwijaya',
          badgePria: 'Pangeran Muda',
          sectionTitle: 'Pernikahan Adat Palembang',
        };
      case 'lampung':
        return {
          wanita: 'Mulei Tapis',
          pria: 'Mekhanai Lampung',
          badgeWanita: 'Gadis Tapis',
          badgePria: 'Bujang Megow Pak',
          sectionTitle: 'Begawi Adat Lampung',
        };
      default:
        return {
          wanita: 'Mempelai Wanita',
          pria: 'Mempelai Pria',
          badgeWanita: 'Mempelai Adat',
          badgePria: 'Mempelai Adat',
          sectionTitle: 'Ragam Adat Nusantara',
        };
    }
  }

  if (kat === 'Minimalis') {
    return {
      wanita: 'The Bride',
      pria: 'The Groom',
      badgeWanita: '01 / BRIDE',
      badgePria: '02 / GROOM',
      sectionTitle: 'Bride & Groom',
    };
  }

  if (kat === 'Luxury') {
    return {
      wanita: 'Mademoiselle Bride',
      pria: 'Monsieur Groom',
      badgeWanita: 'HAUTE COUTURE',
      badgePria: 'BLACK TIE',
      sectionTitle: 'The Honored Couple',
    };
  }

  if (kat === 'Floral & Elegan') {
    return {
      wanita: 'Mempelai Wanita',
      pria: 'Mempelai Pria',
      badgeWanita: 'Botanical Grace',
      badgePria: 'Gentleman Romance',
      sectionTitle: 'Dua Jiwa Satu Hati',
    };
  }

  if (kat === 'Vintage') {
    return {
      wanita: 'The Dearest Bride',
      pria: 'The Honorable Groom',
      badgeWanita: 'PORTRAIT 1924',
      badgePria: 'PORTRAIT 1924',
      sectionTitle: 'A Timeless Union',
    };
  }

  if (kat === 'Animasi & Game') {
    return {
      wanita: 'Player 1 (The Bride)',
      pria: 'Player 2 (The Groom)',
      badgeWanita: 'LVL 99 • CHARISMA MAX',
      badgePria: 'LVL 99 • STRENGTH MAX',
      sectionTitle: 'Choose Your Characters',
    };
  }

  return {
    wanita: 'Mempelai Wanita',
    pria: 'Mempelai Pria',
    sectionTitle: 'Kedua Mempelai',
  };
}

export interface EventCulturalLabels {
  primaryTitle: string;
  secondaryTitle: string;
  badge: string;
}

export function getEventCulturalLabels(theme: ThemeDefinition): EventCulturalLabels {
  const kat = theme.kategori;
  const adat = getAdatSubtype(theme);

  if (kat === 'Adat Nusantara') {
    switch (adat) {
      case 'jawa':
        return {
          primaryTitle: 'Ijab Qabul / Akad Nikah',
          secondaryTitle: 'Pahargyan Temu Manten & Resepsi',
          badge: 'Ritual Luhur Kejawen',
        };
      case 'sunda':
        return {
          primaryTitle: 'Akad Nikah Walimatun',
          secondaryTitle: 'Upacara Sawer & Resepsi',
          badge: 'Upacara Adat Priangan',
        };
      case 'minang':
        return {
          primaryTitle: 'Ijab Qabul di Rumah Gadang',
          secondaryTitle: 'Pesta Adat Baralek Gadang',
          badge: 'Karapatan Adat Minang',
        };
      case 'batak':
        return {
          primaryTitle: 'Pamasu-masuon di Gereja',
          secondaryTitle: 'Ulaon Unjuk & Mangulosi',
          badge: 'Gondang Sabangunan Batak',
        };
      case 'bali':
        return {
          primaryTitle: 'Upacara Pawiwahan & Pabeakalan',
          secondaryTitle: 'Resepsi Ramah Tamah Bali',
          badge: 'Yadnya Suci Dewata',
        };
      case 'aceh':
        return {
          primaryTitle: 'Ijab Kabul Khidmat',
          secondaryTitle: 'Walimatul Ursy (Tueng Dara Baro)',
          badge: 'Syariat & Adat Serambi',
        };
      case 'betawi':
        return {
          primaryTitle: 'Akad Nikah & Palang Pintu',
          secondaryTitle: 'Hajatan Mantu Betawi',
          badge: 'Pantun & Tabur Beras Kuning',
        };
      default:
        return {
          primaryTitle: 'Akad Nikah / Pemberkatan',
          secondaryTitle: 'Resepsi Upacara Adat',
          badge: 'Pesona Tradisi Luhur',
        };
    }
  }

  if (kat === 'Minimalis') {
    return {
      primaryTitle: 'Holy Matrimony / Akad',
      secondaryTitle: 'Wedding Celebration',
      badge: 'Order of Events',
    };
  }

  if (kat === 'Luxury') {
    return {
      primaryTitle: 'Solemnization of Vows',
      secondaryTitle: 'The Grand Gala Dinner',
      badge: 'VIP Programme',
    };
  }

  if (kat === 'Floral & Elegan') {
    return {
      primaryTitle: 'Sacred Vows & Blessing',
      secondaryTitle: 'Garden Soirée & Banquet',
      badge: 'Celebration Moments',
    };
  }

  if (kat === 'Vintage') {
    return {
      primaryTitle: 'The Sacred Exchange of Vows',
      secondaryTitle: 'Evening Ballroom Soirée',
      badge: 'Official Itinerary',
    };
  }

  if (kat === 'Animasi & Game') {
    return {
      primaryTitle: 'Quest 1: The Sacred Promise',
      secondaryTitle: 'Quest 2: Victory Celebration',
      badge: 'Main Campaign Missions',
    };
  }

  return {
    primaryTitle: 'Akad Nikah',
    secondaryTitle: 'Resepsi Pernikahan',
    badge: 'Agenda Acara',
  };
}

