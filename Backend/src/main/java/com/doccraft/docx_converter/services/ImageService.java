package com.doccraft.docx_converter.services;

import com.doccraft.docx_converter.model.ConversionRecord;
import com.doccraft.docx_converter.model.User;
import lombok.RequiredArgsConstructor;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.rendering.ImageType;
import org.apache.pdfbox.rendering.PDFRenderer;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.IIOImage;
import javax.imageio.ImageIO;
import javax.imageio.ImageWriteParam;
import javax.imageio.ImageWriter;
import javax.imageio.stream.ImageOutputStream;
import java.awt.Color;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

/** Image tools: format changes, compression, and PDF page to PNG. */
@Service
@RequiredArgsConstructor
public class ImageService {

    private final ConversionService base; // shared helpers: saveUpload, saveRecord, ensureDirs

    @Value("${doccraft.output.dir}")
    private String outputDir;

    /** PNG / WebP / JPG -> JPG. */
    public Path toJpg(MultipartFile file, User user, String ip) throws IOException {
        return writeJpg(file, 0.92f, "image-to-jpg", "JPG", user, ip);
    }

    /** Smaller JPG. quality is 1 (smallest) to 100 (best). */
    public Path compress(MultipartFile file, int quality, User user, String ip) throws IOException {
        if (quality < 1 || quality > 100) {
            throw new IllegalArgumentException("Quality must be between 1 and 100.");
        }
        return writeJpg(file, quality / 100f, "compress-image", "JPG", user, ip);
    }

    /** JPG / WebP -> PNG. */
    public Path toPng(MultipartFile file, User user, String ip) throws IOException {
        BufferedImage image = readImage(file);
        Path output = newOutput(".png");
        ImageIO.write(image, "png", output.toFile());
        base.saveRecord(file, output.getFileName().toString(), "IMAGE", "PNG", "image-to-png",
                output, user, ip, ConversionRecord.Status.SUCCESS);
        return output;
    }

    /** First page of a PDF -> PNG. */
    public Path pdfToPng(MultipartFile file, User user, String ip) throws IOException {
        base.ensureDirs();
        Path input = base.saveUpload(file);
        Path output = newOutput(".png");
        try (PDDocument pdf = Loader.loadPDF(input.toFile())) {
            BufferedImage image = new PDFRenderer(pdf).renderImageWithDPI(0, 150, ImageType.RGB);
            ImageIO.write(image, "png", output.toFile());
        }
        base.saveRecord(file, output.getFileName().toString(), "PDF", "PNG", "pdf-to-png",
                output, user, ip, ConversionRecord.Status.SUCCESS);
        return output;
    }

    // ── helpers ──────────────────────────────────────────────────────────────

    private Path writeJpg(MultipartFile file, float quality, String toolId, String toFormat,
                           User user, String ip) throws IOException {
        BufferedImage image = readImage(file);
        Path output = newOutput(".jpg");

        // JPG has no transparency, so draw the image on a white background first.
        BufferedImage flat = new BufferedImage(image.getWidth(), image.getHeight(), BufferedImage.TYPE_INT_RGB);
        flat.createGraphics().drawImage(image, 0, 0, Color.WHITE, null);

        ImageWriter writer = ImageIO.getImageWritersByFormatName("jpg").next();
        ImageWriteParam params = writer.getDefaultWriteParam();
        params.setCompressionMode(ImageWriteParam.MODE_EXPLICIT);
        params.setCompressionQuality(quality);
        try (ImageOutputStream out = ImageIO.createImageOutputStream(output.toFile())) {
            writer.setOutput(out);
            writer.write(null, new IIOImage(flat, null, null), params);
        } finally {
            writer.dispose();
        }

        base.saveRecord(file, output.getFileName().toString(), "IMAGE", toFormat, toolId,
                output, user, ip, ConversionRecord.Status.SUCCESS);
        return output;
    }

    private BufferedImage readImage(MultipartFile file) throws IOException {
        base.ensureDirs();
        BufferedImage image = ImageIO.read(file.getInputStream());
        if (image == null) {
            throw new IllegalArgumentException("This file is not a supported image. Use JPG, PNG or GIF.");
        }
        return image;
    }

    private Path newOutput(String extension) {
        return Paths.get(outputDir, UUID.randomUUID() + extension);
    }
}
