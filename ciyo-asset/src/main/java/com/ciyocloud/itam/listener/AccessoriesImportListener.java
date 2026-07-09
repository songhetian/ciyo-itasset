package com.ciyocloud.itam.listener;

import cn.hutool.core.util.ObjectUtil;
import cn.hutool.core.util.StrUtil;
import com.alibaba.excel.context.AnalysisContext;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.ciyocloud.common.exception.BusinessException;
import com.ciyocloud.common.util.SpringContextUtils;
import com.ciyocloud.excel.core.SseProgressExcelListener;
import com.ciyocloud.itam.entity.AccessoriesEntity;
import com.ciyocloud.itam.entity.CategoriesEntity;
import com.ciyocloud.itam.enums.AssetType;
import com.ciyocloud.itam.event.AssetChangedEvent;
import com.ciyocloud.itam.service.AccessoriesService;
import com.ciyocloud.itam.service.CategoriesService;
import com.ciyocloud.itam.util.AssetCodeUtils;
import com.ciyocloud.itam.vo.AccessoriesVO;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;

@Slf4j
public class AccessoriesImportListener extends SseProgressExcelListener<AccessoriesVO> {

    private final AccessoriesService accessoriesService;
    private final CategoriesService categoriesService;
    private final AssetCodeUtils assetCodeUtils;
    private final ApplicationEventPublisher eventPublisher;
    private final Long operatorId;

    public AccessoriesImportListener(String progressKey, Long userId) {
        super(progressKey, userId, false, 50, 1000);
        this.accessoriesService = SpringContextUtils.getBean(AccessoriesService.class);
        this.categoriesService = SpringContextUtils.getBean(CategoriesService.class);
        this.assetCodeUtils = SpringContextUtils.getBean(AssetCodeUtils.class);
        this.eventPublisher = SpringContextUtils.getBean(ApplicationEventPublisher.class);
        this.operatorId = userId;
    }

    @Override
    public void processData(AccessoriesVO accessory, AnalysisContext context) {
        int currentRow = context.readRowHolder().getRowIndex() + 1;

        if (StrUtil.isBlank(accessory.getName())) {
            throw new BusinessException(String.format("第%d行 配件名称不能为空", currentRow));
        }
        if (accessory.getCategoryId() == null && StrUtil.isBlank(accessory.getCategoryName())) {
            throw new BusinessException(String.format("第%d行 分类不能为空", currentRow));
        }
        if (accessory.getQuantity() == null) {
            throw new BusinessException(String.format("第%d行 数量不能为空", currentRow));
        }
        if (accessory.getQuantity() <= 0) {
            throw new BusinessException(String.format("第%d行 数量必须大于0", currentRow));
        }

        if (StrUtil.isNotBlank(accessory.getCategoryName())) {
            CategoriesEntity category = categoriesService.getOneSafe(
                    new LambdaQueryWrapper<CategoriesEntity>()
                            .eq(CategoriesEntity::getName, accessory.getCategoryName())
                            .eq(CategoriesEntity::getCategoryType, AssetType.ACCESSORY)
            );
            if (category == null) {
                throw new BusinessException(String.format("第%d行 分类名称 '%s' 不存在", currentRow, accessory.getCategoryName()));
            }
            accessory.setCategoryId(category.getId());
        }

        if (StrUtil.isBlank(accessory.getAssetNumber())) {
            accessory.setAssetNumber(assetCodeUtils.generate(accessory.getCategoryId()));
        }

        AccessoriesEntity existingByCode = accessoriesService.getOneSafe(
                new LambdaQueryWrapper<AccessoriesEntity>()
                        .eq(AccessoriesEntity::getAssetNumber, accessory.getAssetNumber())
        );

        if (ObjectUtil.isNotNull(existingByCode)) {
            if (accessory.getId() != null && accessory.getId().equals(existingByCode.getId())) {
                accessory.setUpdateBy(operatorId);
                accessory.setCreateBy(existingByCode.getCreateBy());
                accessory.setCreateTime(existingByCode.getCreateTime());
                accessory.setDeleted(existingByCode.getDeleted());
                accessoriesService.updateById(accessory);
            } else {
                throw new BusinessException(String.format("第%d行 资产编号 '%s' 已存在", currentRow, accessory.getAssetNumber()));
            }
        } else {
            accessory.setCreateBy(operatorId);
            accessory.setDeleted(0);
            accessoriesService.save(accessory);
        }

        eventPublisher.publishEvent(new AssetChangedEvent(AssetType.ACCESSORY, accessory.getId(), AssetChangedEvent.ChangeType.SAVE));
    }
}