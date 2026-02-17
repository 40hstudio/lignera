import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

const lenis = new Lenis();

function raf(time) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

function featureAnimation() {
  const wrap = document.querySelector(".feature_wrap");

  if (!wrap) return;

  const video = wrap.querySelector(".feature_visual video");
  const items = wrap.querySelectorAll(".feature_item_wrap");

  let mm = gsap.matchMedia();
  let tl = gsap.timeline({});

  if (wrap && video) {
    let src = video.currentSrc || video.src;

    function once(el, event, fn, opts) {
      var onceFn = function (e) {
        el.removeEventListener(event, onceFn);
        fn.apply(this, arguments);
      };
      el.addEventListener(event, onceFn, opts);
      return onceFn;
    }

    once(document.documentElement, "touchstart", function (e) {
      video.play();
      video.pause();
    });

    gsap.registerPlugin(ScrollTrigger);

    once(video, "loadedmetadata", () => {
      tl.fromTo(
        video,
        { currentTime: 0 },
        { currentTime: video.duration || 1, ease: "none" },
        0,
      );
    });

    setTimeout(function () {
      if (window["fetch"]) {
        fetch(src)
          .then((response) => response.blob())
          .then((response) => {
            var blobURL = URL.createObjectURL(response);
            var t = video.currentTime;

            video.setAttribute("src", blobURL);
            video.currentTime = t + 0.01;
          })
          .catch((err) =>
            console.log("CORS diblokir, scrubbing menggunakan stream biasa."),
          );
      }
    }, 1000);
  }
  mm.add("(width > 48em)", () => {
    if (items) {
      items.forEach((item, index) => {
        tl.fromTo(
          item,
          { opacity: 0, y: 50 },
          { opacity: 1, y: 0, ease: "power2.out", duration: 0.1 },
          index * 0.1,
        );
        tl.to(
          item,
          {
            "--feature-line-scale": 1,
            duration: 0.2,
            ease: "power2.out",
          },
          index * 0.1,
        );
      });
    }
  });

  mm.add("(max-width: 48em)", () => {
    if (items) {
      // 1. Bersihkan timeline sebelumnya agar tidak konflik saat resize
      tl.clear();

      items.forEach((item, index) => {
        const content = item.querySelectorAll(
          ".feature_item_wrap h3, .feature_item_wrap p",
        );

        tl.from(
          item,
          {
            y: "+=40",
            duration: 0.2,
            ease: "power2.out",
          },
          index * 0.1,
        );

        tl.from(
          content,
          {
            opacity: 0,
            duration: 0.2,
            ease: "power2.out",
          },
          index * 0.1,
        );

        tl.to(
          item,
          {
            "--feature-line-scale": 1,
            duration: 0.2,
            ease: "power2.out",
          },
          index * 0.1,
        );
      });
    }
  });

  //   mm.revert();

  ScrollTrigger.create({
    animation: tl,
    trigger: wrap,
    start: "top top",
    end: "+=4000",
    pin: true,
    pinSpacing: true,
    scrub: true,
    // markers: true,
  });
}

function galleryAnimation() {
  const section = document.querySelector(".gallery_wrap");

  if (!section) return;

  const wrap = section.querySelector(".gallery_layout");
  const text = section.querySelector(".gallery_heading");

  const main = document.querySelector('[data-gallery="main"]');

  const split = new SplitText(text, { type: "chars" });

  gsap.set(split.chars, { opacity: 0, x: 15, filter: "blur(10px)" });

  const tl = gsap.timeline({});

  tl.to(split.chars, {
    opacity: 1,
    x: 0,
    filter: "blur(0px)",
    duration: 0.5,
    stagger: 0.02,
  })
    .from(wrap, {
      scale: 1,
      duration: 1,
      ease: "power2.out",
    })
    .from(
      main,
      {
        borderRadius: 0,
        duration: 1,
        ease: "power2.out",
      },
      "<",
    )
    .to(wrap, {
      duration: 1.2,
    });

  ScrollTrigger.create({
    animation: tl,
    trigger: section,
    start: "top top",
    scrub: true,
    // markers: true,
  });
}

class ButtonHover {
  constructor(element) {
    this.wrap = element;
    this.decor = element.querySelector(".button_main_decor");

    if (!this.decor) return;

    this.init();
    this.initEvents();
  }

  init() {
    gsap.set(this.decor, {
      xPercent: -50,
      yPercent: -50,
      scale: 0,
      display: "block",
    });

    this.xSet = gsap.quickSetter(this.decor, "x", "px");
    this.ySet = gsap.quickSetter(this.decor, "y", "px");
  }

  getMousePos(e) {
    const rect = this.wrap.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }

  initEvents() {
    this.wrap.addEventListener("mouseenter", (e) => {
      const { x, y } = this.getMousePos(e);

      this.xSet(x);
      this.ySet(y);

      gsap.to(this.decor, {
        scale: 1,
        duration: 0.8,
        ease: "power2.out",
        overwrite: true,
      });
    });

    this.wrap.addEventListener("mouseleave", (e) => {
      const { x, y } = this.getMousePos(e);
      this.xSet(x);
      this.ySet(y);

      gsap.to(this.decor, {
        scale: 0,
        duration: 0.6,
        ease: "power2.in",
        overwrite: true,
      });
    });

    this.wrap.addEventListener("mousemove", (e) => {
      const { x, y } = this.getMousePos(e);

      gsap.to(this.decor, {
        x: x,
        y: y,
        duration: 0.1,
        ease: "power1.out",
        overwrite: "auto",
      });
    });
  }
}

function imageReveal() {
  const images = document.querySelectorAll('[data-img-animation="reveal"]');
  if (images.length === 0) return;

  ScrollTrigger.batch(images, {
    start: "top 80%",
    onEnter: (batch) => {
      gsap.to(batch, {
        "--img-scale": 0,
        duration: 1,
        ease: "power2.out",
        stagger: 0.2,
        overwrite: true,
      });
    },
    onEnterBack: (batch) => {
      gsap.to(batch, { "--img-scale": 0, overwrite: true });
    },
  });
}

function initFunction() {
  featureAnimation();
  galleryAnimation();
  imageReveal();
}

document.addEventListener("DOMContentLoaded", function () {
  initFunction();

  const buttons = document.querySelectorAll(
    ".button_arrow_wrap, .button_main_wrap",
  );

  buttons.forEach((btn) => new ButtonHover(btn));

  document.body.style.opacity = "1";
  lenis.scrollTo(0, 0);
});

window.addEventListener("load", function () {
  ScrollTrigger.refresh();
});
