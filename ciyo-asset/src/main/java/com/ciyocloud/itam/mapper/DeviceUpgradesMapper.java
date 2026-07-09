package com.ciyocloud.itam.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.ciyocloud.itam.entity.DeviceUpgradesEntity;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

/**
 * 设备升级记录Mapper接口
 */
@Mapper
public interface DeviceUpgradesMapper extends BaseMapper<DeviceUpgradesEntity> {

    List<DeviceUpgradesEntity> selectByDeviceId(Long deviceId);

    List<DeviceUpgradesEntity> selectRecentUpgrades(int limit);
}