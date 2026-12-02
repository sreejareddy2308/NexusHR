package com.zidio.hr.nexus.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriUtils;

import java.nio.charset.StandardCharsets;

@Service
public class SupabaseStorageService {

    private final RestClient restClient = RestClient.create();

    @Value("${supabase.url}")
    private String supabaseUrl;

    @Value("${supabase.secret-key}")
    private String secretKey;

    @Value("${supabase.bucket}")
    private String bucket;

    public void upload(
            String fileName,
            byte[] fileBytes,
            String contentType
    ) {
        String url = buildUrl(
                "/storage/v1/object/" + bucket + "/" + encode(fileName)
        );

        restClient.post()
                .uri(url)
                .header("apikey", secretKey)
                .header(HttpHeaders.CONTENT_TYPE, contentType)
                .header("x-upsert", "false")
                .body(fileBytes)
                .retrieve()
                .toBodilessEntity();
    }

    public byte[] download(String fileName) {

        String url = buildUrl(
                "/storage/v1/object/authenticated/"
                        + bucket + "/" + encode(fileName)
        );

        byte[] result = restClient.get()
                .uri(url)
                .header("apikey", secretKey)
                .retrieve()
                .body(byte[].class);

        if (result == null) {
            throw new IllegalStateException(
                    "Unable to download document from storage"
            );
        }

        return result;
    }

    private String buildUrl(String path) {
        return supabaseUrl.replaceAll("/+$", "") + path;
    }

    private String encode(String fileName) {
        return UriUtils.encodePathSegment(
                fileName,
                StandardCharsets.UTF_8
        );
    }
}