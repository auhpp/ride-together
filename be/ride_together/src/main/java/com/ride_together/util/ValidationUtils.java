package com.ride_together.util;

import org.apache.commons.lang3.ObjectUtils;

import java.lang.reflect.Field;
import java.util.List;

public class ValidationUtils {
    public static boolean params(Object object, List<String> exceptFields) throws IllegalAccessException {
        try {
            Field[] fields = object.getClass().getDeclaredFields();
            for (Field item : fields) {
                item.setAccessible(true);
                String nameField = item.getName();
                if (!exceptFields.contains(nameField)) {
                    Object value = item.get(object);
                    if (item.getType().getName().equals("java.lang.Integer")
                            || item.getType().getName().equals("java.lang.Long")
                            || item.getType().getName().equals("java.lang.Float")
                            || item.getType().getName().equals("java.time.LocalDate")
                            || item.getType().getName().equals("java.time.LocalTime")) {
                        return value != null;
                    } else if (item.getType().getName().equals("java.lang.String")) {
                        return StringUtil.validate(value.toString());
                    } else if (item.getType().getName().equals("java.util.List")) {
                        return value != null && !ObjectUtils.isEmpty(value);
                    }
                }
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return false;
    }
}
