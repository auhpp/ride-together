package com.ride_together.util;

import java.util.Objects;

public class StringUtil {
    public static boolean validate(String param) {
        return !Objects.equals(param, "") && !Objects.equals(param, null);
    }
}
