package com.ciyocloud.itam.req;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ReturnDeviceReq {

    @NotNull(message = "设备ID不能为空")
    private Long deviceId;

    @NotBlank(message = "归还日期不能为空")
    @Size(max = 20, message = "归还日期长度不能超过20")
    private String returnDate;

    @Size(max = 500, message = "归还原因长度不能超过500")
    private String reason;
}
