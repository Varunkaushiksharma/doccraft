package com.doccraft.docx_converter.services;

import com.doccraft.docx_converter.model.ConversionRecord;
import com.doccraft.docx_converter.model.User;
import lombok.RequiredArgsConstructor;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.apache.pdfbox.pdmodel.graphics.state.PDExtendedGraphicsState;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.pdfbox.util.Matrix;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.awt.Color;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Set;
import java.util.TreeSet;
import java.util.UUID;

/** PDF tools that change a PDF's pages or content: delete pages, page numbers, watermark, text. */
@Service
@RequiredArgsConstructor
public class PdfEditService {

    private final ConversionService base; // shared helpers: saveUpload, saveRecord, ensureDirs

    @Value("${doccraft.output.dir}")
    private String outputDir;

    /** Removes pages. `pages` looks like "2,4-6" (1-based). */
    public Path deletePages(MultipartFile file, String pages, User user, String ip) throws IOException {
        base.ensureDirs();
        Path input = base.saveUpload(file);
        Path output = newOutput(".pdf");

        try (PDDocument pdf = Loader.loadPDF(input.toFile())) {
            Set<Integer> toDelete = parsePages(pages, pdf.getNumberOfPages());
            if (toDelete.size() >= pdf.getNumberOfPages()) {
                throw new IllegalArgumentException("You can't delete every page. Keep at least one.");
            }
            // Remove from the end so earlier page numbers stay valid.
            for (int page : new TreeSet<>(toDelete).descendingSet()) {
                pdf.removePage(page - 1);
            }
            pdf.save(output.toFile());
        }
        return finish(file, output, "PDF", "PDF", "delete-pages", user, ip);
    }

    /** Writes "1 / 10" at the bottom centre of every page. */
    public Path addPageNumbers(MultipartFile file, User user, String ip) throws IOException {
        base.ensureDirs();
        Path input = base.saveUpload(file);
        Path output = newOutput(".pdf");

        try (PDDocument pdf = Loader.loadPDF(input.toFile())) {
            PDType1Font font = new PDType1Font(Standard14Fonts.FontName.HELVETICA);
            int total = pdf.getNumberOfPages();
            for (int i = 0; i < total; i++) {
                PDPage page = pdf.getPage(i);
                String label = (i + 1) + " / " + total;
                float width = font.getStringWidth(label) / 1000 * 10;
                PDRectangle box = page.getMediaBox();
                try (PDPageContentStream out = new PDPageContentStream(
                        pdf, page, PDPageContentStream.AppendMode.APPEND, true, true)) {
                    out.beginText();
                    out.setFont(font, 10);
                    out.newLineAtOffset((box.getWidth() - width) / 2, 20);
                    out.showText(label);
                    out.endText();
                }
            }
            pdf.save(output.toFile());
        }
        return finish(file, output, "PDF", "PDF", "add-page-numbers", user, ip);
    }

    /** Draws light grey diagonal text across every page. */
    public Path addWatermark(MultipartFile file, String text, User user, String ip) throws IOException {
        if (text == null || text.isBlank()) {
            throw new IllegalArgumentException("Enter the watermark text.");
        }
        base.ensureDirs();
        Path input = base.saveUpload(file);
        Path output = newOutput(".pdf");

        try (PDDocument pdf = Loader.loadPDF(input.toFile())) {
            PDType1Font font = new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD);
            PDExtendedGraphicsState transparency = new PDExtendedGraphicsState();
            transparency.setNonStrokingAlphaConstant(0.2f);

            for (PDPage page : pdf.getPages()) {
                PDRectangle box = page.getMediaBox();
                // Size the text so it spans roughly 60% of the page width.
                float fontSize = Math.min(72, box.getWidth() * 0.6f / (font.getStringWidth(text.trim()) / 1000));
                float width = font.getStringWidth(text.trim()) / 1000 * fontSize;
                try (PDPageContentStream out = new PDPageContentStream(
                        pdf, page, PDPageContentStream.AppendMode.APPEND, true, true)) {
                    out.setGraphicsStateParameters(transparency);
                    out.setNonStrokingColor(new Color(128, 128, 128));
                    out.beginText();
                    out.setFont(font, fontSize);
                    out.setTextMatrix(Matrix.getRotateInstance(Math.toRadians(45),
                            box.getWidth() / 2 - width / 3, box.getHeight() / 2 - width / 3));
                    out.showText(text.trim());
                    out.endText();
                }
            }
            pdf.save(output.toFile());
        }
        return finish(file, output, "PDF", "PDF", "watermark-pdf", user, ip);
    }

    /** All text in the PDF as a .txt file. */
    public Path extractText(MultipartFile file, User user, String ip) throws IOException {
        base.ensureDirs();
        Path input = base.saveUpload(file);
        Path output = newOutput(".txt");

        try (PDDocument pdf = Loader.loadPDF(input.toFile())) {
            String text = new PDFTextStripper().getText(pdf);
            if (text.isBlank()) {
                throw new IllegalArgumentException("No text found. This PDF may be scanned images.");
            }
            Files.writeString(output, text, StandardCharsets.UTF_8);
        }
        return finish(file, output, "PDF", "TXT", "pdf-to-text", user, ip);
    }

    // ── helpers ──────────────────────────────────────────────────────────────

    /** "2,4-6" with 8 pages -> {2,4,5,6}. Rejects numbers outside the document. */
    private Set<Integer> parsePages(String spec, int totalPages) {
        if (spec == null || spec.isBlank()) {
            throw new IllegalArgumentException("Enter the pages to delete, for example 2,4-6.");
        }
        Set<Integer> pages = new TreeSet<>();
        try {
            for (String part : spec.split(",")) {
                String[] range = part.trim().split("-");
                int from = Integer.parseInt(range[0].trim());
                int to = range.length > 1 ? Integer.parseInt(range[1].trim()) : from;
                for (int p = from; p <= to; p++) pages.add(p);
            }
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException("Pages must look like 2,4-6.");
        }
        for (int p : pages) {
            if (p < 1 || p > totalPages) {
                throw new IllegalArgumentException("Page " + p + " does not exist. This PDF has " + totalPages + " pages.");
            }
        }
        return pages;
    }

    private Path finish(MultipartFile file, Path output, String from, String to, String toolId,
                        User user, String ip) {
        base.saveRecord(file, output.getFileName().toString(), from, to, toolId,
                output, user, ip, ConversionRecord.Status.SUCCESS);
        return output;
    }

    private Path newOutput(String extension) {
        return Paths.get(outputDir, UUID.randomUUID() + extension);
    }
}
