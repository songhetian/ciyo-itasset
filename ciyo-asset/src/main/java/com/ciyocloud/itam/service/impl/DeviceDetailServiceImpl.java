package com.ciyocloud.itam.service.impl;

import com.ciyocloud.itam.entity.DeviceEntity;
import com.ciyocloud.itam.service.DeviceDetailService;
import com.ciyocloud.itam.service.DeviceService;
import com.ciyocloud.itam.service.ModelsService;
import com.ciyocloud.itam.vo.DeviceDetailVO;
import com.ciyocloud.itam.vo.DeviceScanVO;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class DeviceDetailServiceImpl implements DeviceDetailService {

    private final DeviceService deviceService;
    private final ModelsService modelsService;

    @Override
    public DeviceDetailVO getDeviceDetail(Long id) {
        return deviceService.getDeviceDetail(id);
    }

    @Override
    public DeviceScanVO getDeviceDetailByNo(String deviceNo) {
        DeviceEntity deviceEntity = deviceService.getByDeviceNo(deviceNo);
        if (deviceEntity == null) {
            return null;
        }

        DeviceDetailVO detailVO = getDeviceDetail(deviceEntity.getId());
        DeviceScanVO scanVO = new DeviceScanVO();
        BeanUtils.copyProperties(detailVO, scanVO);

        return scanVO;
    }
}
