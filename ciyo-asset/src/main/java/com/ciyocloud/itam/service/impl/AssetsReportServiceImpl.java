package com.ciyocloud.itam.service.impl;

import com.ciyocloud.itam.service.AccessoriesService;
import com.ciyocloud.itam.service.AssetsReportService;
import com.ciyocloud.itam.service.DeviceService;
import com.ciyocloud.itam.vo.AssetsSummaryVO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AssetsReportServiceImpl implements AssetsReportService {

    private final DeviceService deviceService;
    private final AccessoriesService accessoriesService;

    @Override
    public AssetsSummaryVO getAssetsSummary() {
        AssetsSummaryVO summary = new AssetsSummaryVO();

        Long devices = deviceService.countDevices();
        summary.setTotalDevices(devices);

        Long accessories = accessoriesService.sumQuantity();
        summary.setTotalAccessories(accessories);

        summary.setTotalAssetCount(devices + accessories);

        return summary;
    }
}
