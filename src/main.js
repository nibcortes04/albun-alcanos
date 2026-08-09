import { PageFlip } from 'page-flip';
import { 
  createIcons, 
  ChevronLeft, 
  ChevronRight, 
  ZoomIn, 
  X, 
  ShieldCheck, 
  Trophy, 
  Shield, 
  MousePointer 
} from 'lucide';

// Initialize Lucide icons
createIcons({
  icons: {
    ChevronLeft,
    ChevronRight,
    ZoomIn,
    X,
    ShieldCheck,
    Trophy,
    Shield,
    MousePointer
  }
});

document.addEventListener('DOMContentLoaded', () => {
  const flipbookElement = document.getElementById('flipbook');
  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');
  const pageCurrentSpan = document.getElementById('page-current');
  const pageTotalSpan = document.getElementById('page-total');
  const fullscreenHint = document.getElementById('fullscreen-hint');
  
  const zoomModal = document.getElementById('zoom-modal');
  const zoomImg = document.getElementById('zoom-img');
  const zoomFichaTitle = document.getElementById('zoom-ficha-title');
  const btnZoomClose = document.getElementById('btn-zoom-close');
  const zoomBackdrop = document.getElementById('zoom-backdrop');

  // Compute Page Dimensions (Strictly bound to .flipbook-stage container height)
  const computeDimensions = () => {
    const stage = document.querySelector('.flipbook-stage');
    const isMobile = window.innerWidth <= 768;
    
    const stageH = stage ? (stage.clientHeight - 66) : (window.innerHeight - 70);
    const stageW = stage ? (stage.clientWidth - 20) : (window.innerWidth - 20);

    let pageHeight = Math.max(stageH, 360);
    let pageWidth = Math.floor(pageHeight * 0.68); // 0.68 aspect ratio

    if (!isMobile && (pageWidth * 2) > stageW) {
      pageWidth = Math.floor(stageW / 2);
      pageHeight = Math.floor(pageWidth / 0.68);
    }

    return { pageWidth, pageHeight, isMobile };
  };

  const { pageWidth, pageHeight, isMobile } = computeDimensions();

  // Initialize StPageFlip with size: 'fixed'
  const pageFlip = new PageFlip(flipbookElement, {
    width: pageWidth,
    height: pageHeight,
    size: 'fixed',
    minWidth: 260,
    maxWidth: 850,
    minHeight: 360,
    maxHeight: 950,
    drawShadow: true,
    showCover: false, // 2-PAGE SEAMLESS COVER SPREAD FROM START
    usePortrait: isMobile,
    startPage: 0,
    flippingTime: 700,
    useMouseEvents: true,
    swipeDistance: 30,
    clickEventForward: false
  });

  // Load pages from HTML DOM
  pageFlip.loadFromHTML(document.querySelectorAll('.page'));

  // Update Page Counter
  const updatePageCounter = () => {
    const currentPageIndex = pageFlip.getCurrentPageIndex();
    const totalPages = pageFlip.getPageCount();
    
    // Page counter display
    const pageNum = Math.min(currentPageIndex + 1, 30);
    pageCurrentSpan.textContent = pageNum;
    pageTotalSpan.textContent = 30;

    btnPrev.disabled = currentPageIndex <= 0;
    btnNext.disabled = currentPageIndex >= totalPages - 2;
  };

  // Flipbook State Event Handlers
  pageFlip.on('flip', updatePageCounter);
  pageFlip.on('changeState', updatePageCounter);

  // Floating Control Pill Buttons
  btnPrev.addEventListener('click', (e) => {
    e.stopPropagation();
    pageFlip.flipPrev();
  });

  btnNext.addEventListener('click', (e) => {
    e.stopPropagation();
    pageFlip.flipNext();
  });

  // Keyboard Navigation
  document.addEventListener('keydown', (e) => {
    if (zoomModal.classList.contains('hidden')) {
      if (e.key === 'ArrowLeft') {
        pageFlip.flipPrev();
      } else if (e.key === 'ArrowRight') {
        pageFlip.flipNext();
      }
    } else if (e.key === 'Escape') {
      closeZoomModal();
    }
  });

  // Automatic Fullscreen Trigger on First User Click/Tap
  const autoFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
    if (fullscreenHint) {
      fullscreenHint.classList.add('fade-out');
      setTimeout(() => fullscreenHint.remove(), 600);
    }
    document.removeEventListener('click', autoFullscreen);
  };
  document.addEventListener('click', autoFullscreen, { once: true });

  // Zoom Modal Handlers
  const openZoomModal = (title, imgSrc) => {
    zoomFichaTitle.textContent = title;
    zoomImg.src = imgSrc;
    zoomModal.classList.remove('hidden');
  };

  const closeZoomModal = () => {
    zoomModal.classList.add('hidden');
    setTimeout(() => {
      zoomImg.src = '';
    }, 300);
  };

  // Prevent Section Images from triggering page flips
  document.querySelectorAll('.section-img-card').forEach(card => {
    const preventEvt = (e) => {
      e.stopPropagation();
      e.stopImmediatePropagation();
    };
    ['pointerdown', 'mousedown', 'touchstart', 'click'].forEach(evtType => {
      card.addEventListener(evtType, preventEvt, true);
    });
  });

  // Ficha Cards & Equipos Photo Click Handler (CAPTURE PHASE INTERCEPTION)
  document.querySelectorAll('.ficha-card-wrapper, .zoomable-equipos').forEach(card => {
    const handleCardClick = (e) => {
      e.stopPropagation();
      e.stopImmediatePropagation();
      if (e.type === 'click') {
        const fichaNum = card.getAttribute('data-ficha') || '1';
        const title = isNaN(fichaNum) ? fichaNum : `Ficha ${fichaNum}`;
        const imgSrc = card.getAttribute('data-img');
        openZoomModal(title, imgSrc);
      }
    };

    ['pointerdown', 'mousedown', 'touchstart', 'click'].forEach(evtType => {
      card.addEventListener(evtType, handleCardClick, true);
    });
  });

  btnZoomClose.addEventListener('click', closeZoomModal);
  zoomBackdrop.addEventListener('click', closeZoomModal);
  zoomModal.addEventListener('click', (e) => {
    if (e.target === zoomModal || e.target.closest('.zoom-img-container')) {
      closeZoomModal();
    }
  });

  // Dynamic Window Resize Listener
  window.addEventListener('resize', () => {
    const dims = computeDimensions();
    pageFlip.updateFromHtml(document.querySelectorAll('.page'));
  });

  // Initial Counter Update
  setTimeout(updatePageCounter, 200);
});
