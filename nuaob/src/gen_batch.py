import sys, os, concurrent.futures as cf
sys.path.insert(0, os.path.expanduser("~/.hermes/skills/creative/image-gen-with-references/scripts"))
from codex_image_with_refs import generate_with_references

D = os.path.dirname(os.path.abspath(__file__))
STYLE = os.path.expanduser("~/code/buttercup/wokdafok/art/gm_v3.png")
BASE = ("Image 1 is the EXACT style reference: a poppy cartoon sticker illustration — thick even chili-red (#C8340A) "
        "outlines, flat bright colours, glossy white highlight streaks, front view, plain white background, NOTHING "
        "around it. Image 2 is the subject reference photo. Redraw the subject in EXACTLY the same illustration style "
        "and line weight, upright, centered, object fills ~85% of the frame height. ")
END = (" Draw ONLY the object: NO stars, NO sparks, NO speed lines, NO splashes, NO hands, NO gloves, NO cutting board, "
       "no ground shadow, no text. Fully visible with generous margin, perfectly plain solid white background.")
BOWL = ("a round brushed-steel prep bowl (light grey with chili-red outline, simple flat shading), seen from the front, "
        "slightly from above so the contents are visible")
JOBS = {
 "beef": ("beef.jpg", "Subject: two thick raw ENTRECOTE (ribeye) steaks, about 2.5 cm thick, lying side by side on a small "
          "white plate, seen slightly from above: deep red meat with fine white marbling and a creamy white fat edge."),
 "yamay": ("yamay.png", "Subject: this exact YAMAY soy sauce bottle with REAL proportions, upright and symmetrical. Keep the "
          "bottle shape, cap and label colours/layout of the photo; the label may be simplified but the word 'yamay' "
          "must stay legible exactly like in the photo."),
 "corianderroot": (None, "Subject (no photo, invent it): a small bundle of six fresh CORIANDER ROOTS as used in Thai cooking: "
          "pale beige-white tap roots with thin hairy rootlets, each attached to a short piece of pale green stem, "
          "standing upright tied loosely together."),
 "pepper": ("marinad.jpg", f"Subject: {BOWL}, heaped with COARSELY CRUSHED BLACK PEPPERCORNS (cracked dark-brown and "
          "pale-grey pepper pieces, not fine powder), a small spoon resting in it."),
 "oil": (None, "Subject (no photo, invent it): a simple clear plastic bottle of pale golden VEGETABLE OIL with a yellow "
          "screw cap and a plain blank label, upright, real proportions."),
 "ginger": (None, "Subject (no photo, invent it): a knobbly piece of fresh GINGER root (light tan skin, a cut end showing "
          "pale yellow flesh) plus a few thin matchsticks of ginger in front."),
 "dish": ("dish.jpg", "Subject: the finished dish exactly like the photo: on a round white plate, overlapping slices of "
          "braised beef (dark peppery brown crust, pink medium centre) piled on a bed of round cucumber slices, glossy "
          "dark soy-pepper sauce drizzled over. Wider landscape composition."),
}


def run(k):
    sub, desc = JOBS[k]
    out = os.path.join(D, "..", "art", k + ".png")
    if os.path.exists(out):
        return k, "skip"
    try:
        generate_with_references(style_path=STYLE, subject_path=os.path.join(D, sub) if sub else STYLE,
                                 prompt=BASE + desc + END, output_path=out, quality="high",
                                 size="1536x1024" if k == "dish" else "1024x1536")
        return k, "ok" if os.path.exists(out) else "noimg"
    except Exception as e:
        return k, "ERR " + str(e)[:200]


if __name__ == "__main__":
    keys = sys.argv[1:] or list(JOBS)
    with cf.ThreadPoolExecutor(4) as ex:
        for k, r in ex.map(run, keys):
            print(k, r, flush=True)
