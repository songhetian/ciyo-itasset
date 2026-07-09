package com.ciyocloud.common.util;

import java.math.BigDecimal;
import java.util.Map;

/**
 * Map 工具类
 *
 * @author codeck
 * @since 2026-07-06
 */
public class MapUtils {

    /**
     * 大小写不敏感的 Map 取值
     *
     * @param map 目标 Map
     * @param key 查找的 key（不区分大小写）
     * @return 找到的值，如果不存在返回 null
     */
    public static Object getValueCaseInsensitive(Map<String, Object> map, String key) {
        if (map == null) {
            return null;
        }
        if (map.containsKey(key)) {
            return map.get(key);
        }
        if (map.containsKey(key.toUpperCase())) {
            return map.get(key.toUpperCase());
        }
        if (map.containsKey(key.toLowerCase())) {
            return map.get(key.toLowerCase());
        }
        return null;
    }

    /**
     * 从 Map 中获取 String 值（大小写不敏感）
     *
     * @param map 目标 Map
     * @param key 查找的 key（不区分大小写）
     * @return String 值，不存在时返回 null
     */
    public static String getString(Map<String, Object> map, String key) {
        Object val = getValueCaseInsensitive(map, key);
        return val != null ? val.toString() : null;
    }

    /**
     * 从 Map 中获取 Long 值（大小写不敏感）
     *
     * @param map 目标 Map
     * @param key 查找的 key（不区分大小写）
     * @return Long 值，不存在或转换失败时返回 0
     */
    public static Long getLong(Map<String, Object> map, String key) {
        if (map == null) {
            return 0L;
        }
        Object val = getValueCaseInsensitive(map, key);
        if (val == null) {
            return 0L;
        }
        if (val instanceof Number) {
            return ((Number) val).longValue();
        }
        try {
            return Long.parseLong(val.toString());
        } catch (Exception e) {
            return 0L;
        }
    }

    /**
     * 从 Map 中获取 BigDecimal 值（大小写不敏感）
     *
     * @param map 目标 Map
     * @param key 查找的 key（不区分大小写）
     * @return BigDecimal 值，不存在时返回 BigDecimal.ZERO
     */
    public static BigDecimal getBigDecimal(Map<String, Object> map, String key) {
        Object val = getValueCaseInsensitive(map, key);
        if (val == null) {
            return BigDecimal.ZERO;
        }
        if (val instanceof BigDecimal) {
            return (BigDecimal) val;
        }
        return new BigDecimal(val.toString());
    }
}