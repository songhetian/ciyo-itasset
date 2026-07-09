package com.ciyocloud.common.util;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

/**
 * MapUtils 单元测试
 */
class MapUtilsTest {

    @Test
    @DisplayName("getValueCaseInsensitive - key 存在时返回值")
    void shouldReturnValueWhenKeyExists() {
        Map<String, Object> map = new HashMap<>();
        map.put("totalValue", 12345);

        Object result = MapUtils.getValueCaseInsensitive(map, "totalValue");

        assertNotNull(result);
        assertEquals(12345, result);
    }

    @Test
    @DisplayName("getValueCaseInsensitive - key 大写版本存在时返回值")
    void shouldReturnValueWhenUpperCaseKeyExists() {
        Map<String, Object> map = new HashMap<>();
        map.put("TOTALVALUE", 12345);

        Object result = MapUtils.getValueCaseInsensitive(map, "totalValue");

        assertNotNull(result);
        assertEquals(12345, result);
    }

    @Test
    @DisplayName("getValueCaseInsensitive - key 小写版本存在时返回值")
    void shouldReturnValueWhenLowerCaseKeyExists() {
        Map<String, Object> map = new HashMap<>();
        map.put("totalvalue", 12345);

        Object result = MapUtils.getValueCaseInsensitive(map, "totalValue");

        assertNotNull(result);
        assertEquals(12345, result);
    }

    @Test
    @DisplayName("getValueCaseInsensitive - key 不存在时返回 null")
    void shouldReturnNullWhenKeyNotFound() {
        Map<String, Object> map = new HashMap<>();
        map.put("otherKey", 12345);

        Object result = MapUtils.getValueCaseInsensitive(map, "totalValue");

        assertNull(result);
    }

    @Test
    @DisplayName("getValueCaseInsensitive - map 为 null 时返回 null")
    void shouldReturnNullWhenMapIsNull() {
        Object result = MapUtils.getValueCaseInsensitive(null, "totalValue");

        assertNull(result);
    }

    // ===== getString tests =====

    @Test
    @DisplayName("getString - 正常字符串值")
    void shouldReturnStringWhenValueIsString() {
        Map<String, Object> map = new HashMap<>();
        map.put("statsMonth", "2026-07");

        String result = MapUtils.getString(map, "statsMonth");

        assertEquals("2026-07", result);
    }

    @Test
    @DisplayName("getString - 值不存在时返回 null")
    void shouldReturnNullStringWhenKeyNotFound() {
        Map<String, Object> map = new HashMap<>();
        map.put("otherKey", "value");

        String result = MapUtils.getString(map, "statsMonth");

        assertNull(result);
    }

    @Test
    @DisplayName("getString - map 为 null 时返回 null")
    void shouldReturnNullStringWhenMapIsNull() {
        String result = MapUtils.getString(null, "statsMonth");

        assertNull(result);
    }

    @Test
    @DisplayName("getString - 值非字符串时调用 toString")
    void shouldReturnToStringWhenValueNotString() {
        Map<String, Object> map = new HashMap<>();
        map.put("numberKey", 12345);

        String result = MapUtils.getString(map, "numberKey");

        assertEquals("12345", result);
    }

    // ===== getLong tests =====

    @Test
    @DisplayName("getLong - 正常 Long 值")
    void shouldReturnLongWhenValueIsLong() {
        Map<String, Object> map = new HashMap<>();
        map.put("totalDevices", 100L);

        Long result = MapUtils.getLong(map, "totalDevices");

        assertEquals(100L, result);
    }

    @Test
    @DisplayName("getLong - Integer 值转换为 Long")
    void shouldReturnLongWhenValueIsInteger() {
        Map<String, Object> map = new HashMap<>();
        map.put("totalDevices", 100);

        Long result = MapUtils.getLong(map, "totalDevices");

        assertEquals(100L, result);
    }

    @Test
    @DisplayName("getLong - 值不存在时返回 0")
    void shouldReturnZeroLongWhenKeyNotFound() {
        Map<String, Object> map = new HashMap<>();
        map.put("otherKey", 100L);

        Long result = MapUtils.getLong(map, "totalDevices");

        assertEquals(0L, result);
    }

    @Test
    @DisplayName("getLong - map 为 null 时返回 0")
    void shouldReturnZeroLongWhenMapIsNull() {
        Long result = MapUtils.getLong(null, "totalDevices");

        assertEquals(0L, result);
    }

    @Test
    @DisplayName("getLong - 字符串数字转换为 Long")
    void shouldReturnLongWhenValueIsStringNumber() {
        Map<String, Object> map = new HashMap<>();
        map.put("totalDevices", "100");

        Long result = MapUtils.getLong(map, "totalDevices");

        assertEquals(100L, result);
    }

    @Test
    @DisplayName("getLong - 非法字符串返回 0")
    void shouldReturnZeroLongWhenValueIsInvalidString() {
        Map<String, Object> map = new HashMap<>();
        map.put("totalDevices", "abc");

        Long result = MapUtils.getLong(map, "totalDevices");

        assertEquals(0L, result);
    }

    // ===== getBigDecimal tests =====

    @Test
    @DisplayName("getBigDecimal - 正常 BigDecimal 值")
    void shouldReturnBigDecimalWhenValueIsBigDecimal() {
        Map<String, Object> map = new HashMap<>();
        map.put("totalValue", new BigDecimal("12345.67"));

        BigDecimal result = MapUtils.getBigDecimal(map, "totalValue");

        assertEquals(new BigDecimal("12345.67"), result);
    }

    @Test
    @DisplayName("getBigDecimal - Long 值转换为 BigDecimal")
    void shouldReturnBigDecimalWhenValueIsLong() {
        Map<String, Object> map = new HashMap<>();
        map.put("totalValue", 12345L);

        BigDecimal result = MapUtils.getBigDecimal(map, "totalValue");

        assertEquals(new BigDecimal("12345"), result);
    }

    @Test
    @DisplayName("getBigDecimal - 值不存在时返回 ZERO")
    void shouldReturnZeroBigDecimalWhenKeyNotFound() {
        Map<String, Object> map = new HashMap<>();
        map.put("otherKey", new BigDecimal("100"));

        BigDecimal result = MapUtils.getBigDecimal(map, "totalValue");

        assertEquals(BigDecimal.ZERO, result);
    }

    @Test
    @DisplayName("getBigDecimal - map 为 null 时返回 ZERO")
    void shouldReturnZeroBigDecimalWhenMapIsNull() {
        BigDecimal result = MapUtils.getBigDecimal(null, "totalValue");

        assertEquals(BigDecimal.ZERO, result);
    }

    @Test
    @DisplayName("getBigDecimal - 字符串数字转换为 BigDecimal")
    void shouldReturnBigDecimalWhenValueIsStringNumber() {
        Map<String, Object> map = new HashMap<>();
        map.put("totalValue", "12345.67");

        BigDecimal result = MapUtils.getBigDecimal(map, "totalValue");

        assertEquals(new BigDecimal("12345.67"), result);
    }
}