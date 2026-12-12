package com.doccraft.docx_converter.controller;

import com.doccraft.docx_converter.model.User;
import com.doccraft.docx_converter.services.ImageService;
import com.doccraft.docx_converter.services.PdfEditService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Path;

/**
 * Image tools and PDF editing tools. Every endpoint takes a "file" upload and
 * returns the result as a download: POST /api/convert/<tool>.
 */
@RestController
@RequestMapping("/api/convert")
@RequiredArgsConstructor
public class ToolsController {

    private final ImageService images;
    private final PdfEditService pdfEdits;

    // ── Images ───────────────────────────────────────────────────────────────

    @PostMapping("/image-to-jpg")
    public ResponseEntity<Resource> imageToJpg(@RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal User user, HttpServletRequest req) throws Exception {
        return download(images.toJpg(file, user, req.getRemoteAddr()), "converted.jpg", MediaType.IMAGE_JPEG_VALUE);
    }

    @PostMapping("/image-to-png")
    public ResponseEntity<Resource> imageToPng(@RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal User user, HttpServletRequest req) throws Exception {
        return download(images.toPng(file, user, req.getRemoteAddr()), "converted.png", MediaType.IMAGE_PNG_VALUE);
    }

    @PostMapping("/compress-image")
    public ResponseEntity<Resource> compressImage(@RequestParam("file") MultipartFile file,
            @RequestParam(value = "quality", defaultValue = "70") int quality,
            @AuthenticationPrincipal User user, HttpServletRequest req) throws Exception {
        return download(images.compress(file, quality, user, req.getRemoteAddr()), "compressed.jpg", MediaType.IMAGE_JPEG_VALUE);
    }

    @PostMapping("/pdf-to-png")
    public ResponseEntity<Resource> pdfToPng(@RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal User user, HttpServletRequest req) throws Exception {
        return download(images.pdfToPng(file, user, req.getRemoteAddr()), "converted.png", MediaType.IMAGE_PNG_VALUE);
    }

    // ── PDF editing ──────────────────────────────────────────────────────────

    @PostMapping("/delete-pages")
    public ResponseEntity<Resource> deletePages(@RequestParam("file") MultipartFile file,
            @RequestParam("pages") String pages,
            @AuthenticationPrincipal User user, HttpServletRequest req) throws Exception {
        return download(pdfEdits.deletePages(file, pages, user, req.getRemoteAddr()), "edited.pdf", MediaType.APPLICATION_PDF_VALUE);
    }

    @PostMapping("/add-page-numbers")
    public ResponseEntity<Resource> addPageNumbers(@RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal User user, HttpServletRequest req) throws Exception {
        return download(pdfEdits.addPageNumbers(file, user, req.getRemoteAddr()), "numbered.pdf", MediaType.APPLICATION_PDF_VALUE);
    }

    @PostMapping("/watermark-pdf")
    public ResponseEntity<Resource> watermarkPdf(@RequestParam("file") MultipartFile file,
            @RequestParam("text") String text,
            @AuthenticationPrincipal User user, HttpServletRequest req) throws Exception {
        return download(pdfEdits.addWatermark(file, text, user, req.getRemoteAddr()), "watermarked.pdf", MediaType.APPLICATION_PDF_VALUE);
    }

    @PostMapping("/pdf-to-text")
    public ResponseEntity<Resource> pdfToText(@RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal User user, HttpServletRequest req) throws Exception {
        return download(pdfEdits.extractText(file, user, req.getRemoteAddr()), "text.txt", MediaType.TEXT_PLAIN_VALUE);
    }

    // ── helper ───────────────────────────────────────────────────────────────

    private ResponseEntity<Resource> download(Path file, String filename, String contentType) {
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .body(new FileSystemResource(file));
    }
}
