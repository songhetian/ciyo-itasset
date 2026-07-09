package com.ciyocloud.itam.req;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class PageRequestValidationTest {

    private static Validator validator;

    @BeforeAll
    static void setUp() {
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
    }

    @Test
    void shouldPassWhenCurrentIsOne() {
        com.ciyocloud.common.entity.request.PageRequest request = new com.ciyocloud.common.entity.request.PageRequest();
        request.setCurrent(1);
        request.setSize(10);

        var violations = validator.validate(request);
        assertTrue(violations.isEmpty());
    }

    @Test
    void shouldFailWhenCurrentIsZero() {
        com.ciyocloud.common.entity.request.PageRequest request = new com.ciyocloud.common.entity.request.PageRequest();
        request.setCurrent(0);
        request.setSize(10);

        var violations = validator.validate(request);
        assertFalse(violations.isEmpty());
        assertTrue(violations.stream().anyMatch(v -> v.getMessage().contains("页码最小为1")));
    }

    @Test
    void shouldFailWhenSizeExceedsMax() {
        com.ciyocloud.common.entity.request.PageRequest request = new com.ciyocloud.common.entity.request.PageRequest();
        request.setCurrent(1);
        request.setSize(200);

        var violations = validator.validate(request);
        assertFalse(violations.isEmpty());
        assertTrue(violations.stream().anyMatch(v -> v.getMessage().contains("每页数量最大为100")));
    }
}

class ReturnDeviceReqValidationTest {

    private static Validator validator;

    @BeforeAll
    static void setUp() {
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
    }

    @Test
    void shouldPassWhenAllFieldsValid() {
        ReturnDeviceReq request = new ReturnDeviceReq();
        request.setDeviceId(1L);
        request.setReturnDate("2026-07-07");
        request.setReason("设备故障");

        var violations = validator.validate(request);
        assertTrue(violations.isEmpty());
    }

    @Test
    void shouldFailWhenDeviceIdIsNull() {
        ReturnDeviceReq request = new ReturnDeviceReq();
        request.setReturnDate("2026-07-07");

        var violations = validator.validate(request);
        assertFalse(violations.isEmpty());
        assertTrue(violations.stream().anyMatch(v -> v.getMessage().contains("设备ID不能为空")));
    }

    @Test
    void shouldFailWhenReturnDateIsBlank() {
        ReturnDeviceReq request = new ReturnDeviceReq();
        request.setDeviceId(1L);
        request.setReturnDate("");

        var violations = validator.validate(request);
        assertFalse(violations.isEmpty());
        assertTrue(violations.stream().anyMatch(v -> v.getMessage().contains("归还日期不能为空")));
    }

    @Test
    void shouldFailWhenReasonTooLong() {
        ReturnDeviceReq request = new ReturnDeviceReq();
        request.setDeviceId(1L);
        request.setReturnDate("2026-07-07");
        request.setReason("A".repeat(501));

        var violations = validator.validate(request);
        assertFalse(violations.isEmpty());
        assertTrue(violations.stream().anyMatch(v -> v.getMessage().contains("归还原因长度不能超过500")));
    }
}