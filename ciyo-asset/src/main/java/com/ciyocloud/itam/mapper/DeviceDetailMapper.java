package com.ciyocloud.itam.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.ciyocloud.itam.entity.DeviceEntity;
import com.ciyocloud.itam.vo.DeviceDetailVO;
import org.apache.ibatis.annotations.Param;

public interface DeviceDetailMapper extends BaseMapper<DeviceEntity> {

    DeviceDetailVO selectDeviceDetailById(@Param("id") Long id);
}
