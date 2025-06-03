package com.ride_together.service.impl;

import com.ride_together.dto.response.RouteResponse;
import com.ride_together.service.RouteService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.experimental.NonFinal;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONArray;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URI;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@Slf4j
public class RouteServiceImp implements RouteService {

    @NonFinal
    @Value("${open-route-service.api.key}")
    String apiKey;

    @NonFinal
    @Value("${open-route-service.api.endpoint}")
    String apiURL;

    @NonFinal
    @Value("${open-route-service.api.profile}")
    String profile;


    @Override
    public RouteResponse calculateDurationDirections(String source, String destination) {
        try {
            //Create http request
            String strUrl = apiURL + "directions/" + profile + "?api_key=" + apiKey
                    + "&start=" + source.replaceAll(" ", "")
                    + "&end=" + destination.replaceAll(" ", "");
            URI uri = URI.create(strUrl);
            URL url = uri.toURL();
            HttpURLConnection http = (HttpURLConnection) url.openConnection();
            http.setRequestMethod("GET");
            http.setDoOutput(true);
            http.setRequestProperty("Content-Type", "application/json");
            http.setRequestProperty("Accept", "application/json, application/geo+json, " +
                    "application/gpx+xml, img/png; charset=utf-8");
            InputStream in = http.getInputStream();
            //Receive response
            String responseBody = new BufferedReader(
                    new InputStreamReader(in, StandardCharsets.UTF_8))
                    .lines()
                    .collect(Collectors.joining("\n"));
            JSONObject geoResponse = new JSONObject(responseBody);
            JSONArray features = geoResponse.getJSONArray("features");
            JSONObject feature = features.getJSONObject(0);
            JSONObject properties = feature.getJSONObject("properties");
            JSONObject summary = properties.getJSONObject("summary");
            //Get duration and distance
            Double duration = summary.getDouble("duration");
            Double distance = summary.getDouble("distance");
            http.disconnect();
            return RouteResponse.builder()
                    .duration(duration)
                    .distance(distance)
                    .build();
        } catch (IOException e) {
            log.error("Error occurred on Open Route Service");
            log.error(e.getMessage());
        }
        return null;
    }
}
