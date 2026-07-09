package com.ciyocloud.common.entity.request;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.Data;

@Data
public class PageRequest {

    @Min(value = 1, message = "页码最小为1")
    private int current = 1;

    @Min(value = 1, message = "每页数量最小为1")
    @Max(value = 100, message = "每页数量最大为100")
    private int size = 20;

    public int getOffsetNum() {
        return (current - 1) * size;
    }

    public <T> Page<T> toMpPage() {
        return new Page<>(current, size);
    }
}
