;; Renders page one of each locked DMV sheet template (styles 2-4) to <dir>/style<n>.png at 40 dpi,
;; for the membership-card mockup in pdf-options-mockups.js. Get the PDFs with
;; git show gitea/premerge/integration-to-dmv:resources/fillable-char-sheetstyle-<n>-0-spells.pdf
;; Run from a code worktree: lein run -m clojure.main <this file> <dir>
(import '[org.apache.pdfbox Loader] '[org.apache.pdfbox.rendering PDFRenderer ImageType] '[javax.imageio ImageIO])
(let [dir (first *command-line-args*)]
  (doseq [n [2 3 4]]
    (with-open [d (Loader/loadPDF (java.io.File. (str dir "/style" n ".pdf")))]
      (let [img (.renderImageWithDPI (PDFRenderer. d) 0 (float 40) ImageType/RGB)]
        (ImageIO/write img "png" (java.io.File. (str dir "/style" n ".png")))
        (println n (.getWidth img) (.getHeight img))))))
