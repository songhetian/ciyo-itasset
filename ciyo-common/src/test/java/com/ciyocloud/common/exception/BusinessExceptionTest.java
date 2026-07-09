package com.ciyocloud.common.exception;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class BusinessExceptionTest {

    @Test
    void shouldReturn501Code() {
        BusinessException exception = new BusinessException("测试业务异常");
        assertEquals(501, exception.getCode(), "BusinessException 应该返回错误码 501");
    }

    @Test
    void shouldReturnMessage() {
        String message = "测试业务异常";
        BusinessException exception = new BusinessException(message);
        assertEquals(message, exception.getMessage());
        assertEquals(message, exception.getMsg());
    }

    @Test
    void shouldBeInstanceOfBaseException() {
        BusinessException exception = new BusinessException("测试");
        assertTrue(exception instanceof BaseException);
    }
}
