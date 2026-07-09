package com.ciyocloud.itam.req;

import com.ciyocloud.common.entity.request.BaseRequest;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
public class DevicePageReq extends BaseRequest {
    private static final long serialVersionUID = 1L;

    @Size(max = 50, message = "资产标签长度不能超过50")
    private String assetTag;

    @Size(max = 50, message = "设备编号长度不能超过50")
    private String deviceNo;

    private Long modelId;

    @Min(value = 0, message = "状态值最小为0")
    @Max(value = 10, message = "状态值最大为10")
    private Integer assetsStatus;

    @Size(max = 100, message = "序列号长度不能超过100")
    private String serial;

    @Size(max = 100, message = "设备名称长度不能超过100")
    private String name;

    private Long assignedTo;

    @Size(max = 50, message = "分配人名称长度不能超过50")
    private String assignedToName;
}