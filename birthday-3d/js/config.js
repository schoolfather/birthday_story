export const STORAGE_KEY = 'birthday3d_config';

export const DEFAULT_PHOTOS = [
  {
    id: 'p1',
    src: '',
    artTheme: 'sunset',
    date: '15/06/2024',
    title: 'Buổi chiều đầu tiên',
    note: 'Ánh hoàng hôn hôm đó đẹp thật, nhưng ánh mắt em còn rực rỡ hơn cả bầu trời. Khoảnh khắc ấy anh biết tim mình đã có chỗ để thuộc về.',
  },
  {
    id: 'p2',
    src: '',
    artTheme: 'coffee',
    date: '22/08/2024',
    title: 'Ly cà phê & tiếng cười',
    note: 'Một góc quán nhỏ, hai ly đồ uống ấm và những câu chuyện chẳng muốn dừng. Chỉ cần ngồi đối diện em thôi, cả thế giới ngoài kia bỗng dịu lại.',
  },
  {
    id: 'p3',
    src: '',
    artTheme: 'ferris',
    date: '14/10/2024',
    title: 'Đêm phố lên đèn',
    note: 'Gió đêm se lạnh, vòng quay rực sáng phía sau và bàn tay em ấm thật ấm. Cảm ơn em vì đã để anh nắm tay qua từng con phố.',
  },
  {
    id: 'p4',
    src: '',
    artTheme: 'beach',
    date: '05/01/2025',
    title: 'Tiếng sóng & ánh trăng',
    note: 'Hai đứa đứng lặng nghe biển hát dưới bầu trời đầy sao. Lúc ấy anh chỉ ước thời gian trôi thật chậm để giữ mãi bình yên này.',
  },
  {
    id: 'p5',
    src: '',
    artTheme: 'sakura',
    date: '14/02/2025',
    title: 'Mùa hoa em thích',
    note: 'Những cánh hoa rơi nhẹ trên mái tóc em. Nụ cười hôm đó là bức ảnh đẹp nhất mà anh luôn cất giữ trong trí nhớ.',
  },
  {
    id: 'p6',
    src: '',
    artTheme: 'lanterns',
    date: 'Hôm nay',
    title: 'Và thật nhiều ngày sau',
    note: 'Chặng đường phía trước còn dài lắm. Chúc mừng sinh nhật em — mong mỗi năm sau nữa, anh vẫn được ở cạnh em trong mọi khoảnh khắc!',
  },
];

export const DEFAULT_LANTERN_MESSAGES = [
  'Em có cách làm những ngày bình thường trở nên thật ấm áp.',
  'Nụ cười của em luôn là liều thuốc dịu dàng nhất sau một ngày dài.',
  'Cảm ơn em vì luôn lắng nghe anh bằng cả sự kiên nhẫn.',
  'Anh thương ánh mắt lấp lánh của em mỗi khi nhắc về điều em thích.',
  'Cảm ơn em vì đã xuất hiện và chọn đi cạnh anh.',
  'Giọng nói của em có thể làm dịu lại mọi âu lo trong anh.',
  'Ở bên em, anh thấy mình được là chính mình mà chẳng cần gồng lên.',
  'Mỗi cái nắm tay của em đều khiến anh thấy vững tâm hơn rất nhiều.',
  'Anh thương cả những lúc em hơi bướng bỉnh và dễ thương vô đối.',
  'Chúc em luôn giữ được trái tim ấm nóng và tâm hồn tự do ấy.',
  'Mong mọi ước mơ nhỏ xinh của em đều sẽ nhẹ nhàng nở hoa.',
  'Nếu có một điều ước tối nay, anh chỉ ước em luôn bình an và hạnh phúc ♥',
];

export const DEFAULT_CONFIG = {
  recipientName: 'Em Yêu',
  bannerText: 'HAPPY BIRTHDAY',
  senderName: 'Người thương của em',
  anniversaryDate: '2024-06-15',
  showLoveCounter: true,
  musicMode: 'musicbox',
  voiceDataUrl: '',
  photos: DEFAULT_PHOTOS,
  lanternMessages: DEFAULT_LANTERN_MESSAGES,
  wishes: [
    'Hôm nay là một ngày thật đặc biệt...',
    'Vì đó là ngày thế giới có thêm sự xuất hiện của em.',
    'Một năm nữa lại trôi qua thật nhanh trong chớp mắt,',
    'nhưng từng khoảnh khắc có em bên cạnh đều rực rỡ hơn bao giờ hết.',
    'Cảm ơn em vì đã luôn dịu dàng, ấm áp và ở đây.',
    'Cảm ơn vì những tiếng cười, những cái ôm và cả sự kiên nhẫn.',
    'Chúc em một tuổi mới thật bình an và luôn rạng rỡ,',
    'mọi ước mơ nhỏ xinh đều sẽ tìm được đường nở hoa.',
    'Chúc em luôn đủ mạnh mẽ để bay cao theo điều em thích,',
    'và luôn đủ mềm mại để được yêu thương thật nhiều.',
    'Dù ngày mai có ra sao, hãy nhớ rằng em không bao giờ đơn độc.',
    'Chúc mừng sinh nhật em — mong mọi điều dịu dàng nhất sẽ luôn tìm đến em! ♥',
  ],
};

/**
 * Calculate whole days elapsed since an ISO YYYY-MM-DD date string.
 * Returns null if invalid or in the future.
 */
export function calculateLoveDays(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const parts = dateStr.trim().split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return null;
  const [y, m, d] = parts;
  const start = new Date(y, m - 1, d);
  if (Number.isNaN(start.getTime())) return null;

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = today.getTime() - start.getTime();
  const days = Math.floor(diffMs / 86400000);
  if (days < 0) return null;
  return days + 1;
}

/**
 * Build up to 9 balloon letters starting with H-B-D-♥ plus recipient initials/name.
 */
export function buildBalloonLetters(name) {
  const cleaned = (name || '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '');

  if (!cleaned) {
    return ['H', 'B', 'D', '♥', 'Y', 'O', 'U'];
  }

  const tail = Array.from(cleaned).slice(0, 5);
  return ['H', 'B', 'D', '♥', ...tail];
}

function mergePhotos(savedPhotos) {
  return DEFAULT_PHOTOS.map((def, idx) => {
    const incoming = Array.isArray(savedPhotos) ? savedPhotos[idx] : null;
    if (!incoming || typeof incoming !== 'object') return { ...def };
    return {
      id: def.id,
      src: typeof incoming.src === 'string' ? incoming.src : def.src,
      artTheme: typeof incoming.artTheme === 'string' ? incoming.artTheme : def.artTheme,
      date: typeof incoming.date === 'string' ? incoming.date : def.date,
      title: typeof incoming.title === 'string' ? incoming.title : def.title,
      note: typeof incoming.note === 'string' ? incoming.note : def.note,
    };
  });
}

export function loadConfig() {
  let saved = {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      saved = JSON.parse(raw);
    }
  } catch {
    saved = {};
  }

  const params = new URLSearchParams(window.location.search);
  const urlName = params.get('name');
  const urlMsg = params.get('msg');
  const urlFrom = params.get('from');
  const urlSince = params.get('since');

  const merged = {
    ...DEFAULT_CONFIG,
    ...saved,
  };

  if (urlName && urlName.trim()) {
    merged.recipientName = urlName.trim();
  }
  if (urlFrom && urlFrom.trim()) {
    merged.senderName = urlFrom.trim();
  }
  if (urlSince && /^\d{4}-\d{2}-\d{2}$/.test(urlSince.trim())) {
    merged.anniversaryDate = urlSince.trim();
  }
  if (urlMsg && urlMsg.trim()) {
    const lines = urlMsg
      .split(/\r?\n|\|/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length > 0) {
      merged.wishes = lines;
    }
  }

  if (!Array.isArray(merged.wishes) || merged.wishes.length === 0) {
    merged.wishes = [...DEFAULT_CONFIG.wishes];
  }
  if (!Array.isArray(merged.lanternMessages) || merged.lanternMessages.length === 0) {
    merged.lanternMessages = [...DEFAULT_LANTERN_MESSAGES];
  }
  if (merged.musicMode !== 'mp3' && merged.musicMode !== 'musicbox') {
    merged.musicMode = DEFAULT_CONFIG.musicMode;
  }

  merged.photos = mergePhotos(saved.photos);
  merged.balloonLetters = buildBalloonLetters(merged.recipientName);
  return merged;
}

export function saveConfig(partial) {
  const current = loadConfig();
  const next = {
    recipientName:
      (partial.recipientName ?? current.recipientName).trim() || DEFAULT_CONFIG.recipientName,
    bannerText: (partial.bannerText ?? current.bannerText).trim() || DEFAULT_CONFIG.bannerText,
    senderName: (partial.senderName ?? current.senderName).trim() || DEFAULT_CONFIG.senderName,
    anniversaryDate:
      typeof partial.anniversaryDate === 'string'
        ? partial.anniversaryDate.trim()
        : current.anniversaryDate,
    showLoveCounter:
      typeof partial.showLoveCounter === 'boolean'
        ? partial.showLoveCounter
        : current.showLoveCounter,
    musicMode:
      partial.musicMode === 'mp3' || partial.musicMode === 'musicbox'
        ? partial.musicMode
        : current.musicMode,
    voiceDataUrl:
      typeof partial.voiceDataUrl === 'string' ? partial.voiceDataUrl : current.voiceDataUrl,
    photos: mergePhotos(partial.photos ?? current.photos),
    lanternMessages:
      Array.isArray(partial.lanternMessages) && partial.lanternMessages.length > 0
        ? partial.lanternMessages
        : current.lanternMessages,
    wishes:
      Array.isArray(partial.wishes) && partial.wishes.length > 0
        ? partial.wishes
        : current.wishes,
  };

  let persisted = true;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    persisted = false;
    // If large embedded audio/photos exceeded quota, keep metadata saved
    try {
      const lighter = { ...next, voiceDataUrl: '' };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lighter));
    } catch {
      // Ignore storage failure
    }
  }

  return {
    ...next,
    persisted,
    balloonLetters: buildBalloonLetters(next.recipientName),
  };
}
