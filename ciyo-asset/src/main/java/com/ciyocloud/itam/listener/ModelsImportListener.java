package com.ciyocloud.itam.listener;

import cn.hutool.core.util.ObjectUtil;
import cn.hutool.core.util.StrUtil;
import com.alibaba.excel.context.AnalysisContext;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.ciyocloud.common.exception.BusinessException;
import com.ciyocloud.common.util.SpringContextUtils;
import com.ciyocloud.excel.core.SseProgressExcelListener;
import com.ciyocloud.itam.entity.ModelsEntity;
import com.ciyocloud.itam.service.CategoriesService;
import com.ciyocloud.itam.service.ModelsService;
import com.ciyocloud.itam.vo.ModelsVO;
import lombok.extern.slf4j.Slf4j;

@Slf4j
public class ModelsImportListener extends SseProgressExcelListener<ModelsVO> {

    private final ModelsService modelsService;
    private final CategoriesService categoriesService;
    private final Long operatorId;

    public ModelsImportListener(String progressKey, Long userId) {
        super(progressKey, userId, false, 50, 1000);
        this.modelsService = SpringContextUtils.getBean(ModelsService.class);
        this.categoriesService = SpringContextUtils.getBean(CategoriesService.class);
        this.operatorId = userId;
    }

    @Override
    public void processData(ModelsVO model, AnalysisContext context) {
        int currentRow = context.readRowHolder().getRowIndex() + 1;

        if (StrUtil.isBlank(model.getName())) {
            throw new BusinessException(String.format("第%d行 型号名称不能为空", currentRow));
        }

        if (StrUtil.isNotBlank(model.getCategoryName())) {
            com.ciyocloud.itam.entity.CategoriesEntity category = categoriesService.getOneSafe(
                    new LambdaQueryWrapper<com.ciyocloud.itam.entity.CategoriesEntity>()
                            .eq(com.ciyocloud.itam.entity.CategoriesEntity::getName, model.getCategoryName())
            );
            if (category == null) {
                throw new BusinessException(String.format("第%d行 分类 '%s' 不存在", currentRow, model.getCategoryName()));
            }
            model.setCategoryId(category.getId());
        }

        ModelsEntity existing = modelsService.getOneSafe(
                new LambdaQueryWrapper<ModelsEntity>()
                        .eq(ModelsEntity::getName, model.getName())
        );

        ModelsEntity entity = new ModelsEntity();
        entity.setId(model.getId());
        entity.setName(model.getName());
        entity.setCategoryId(model.getCategoryId());
        entity.setModelNumber(model.getModelNumber());

        if (ObjectUtil.isNull(existing)) {
            entity.setCreateBy(operatorId);
            entity.setDeleted(0);
            modelsService.save(entity);
        } else {
            if (model.getId() != null && model.getId().equals(existing.getId())) {
                entity.setUpdateBy(operatorId);
                entity.setCreateBy(existing.getCreateBy());
                entity.setCreateTime(existing.getCreateTime());
                entity.setDeleted(existing.getDeleted());
                modelsService.updateById(entity);
            } else {
                throw new BusinessException(String.format("型号 '%s' 已存在", model.getName()));
            }
        }
    }
}