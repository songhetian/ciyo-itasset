package com.ciyocloud.common.exception;

public class BusinessException extends BaseException {
    private static final long serialVersionUID = 1L;

    public BusinessException(String msg) {
        super(msg, 501);
    }

    public BusinessException(String msg, Throwable e) {
        super(msg, 501, e);
    }
}
