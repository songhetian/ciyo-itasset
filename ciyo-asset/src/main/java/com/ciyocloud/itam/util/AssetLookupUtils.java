package com.ciyocloud.itam.util;

import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.support.SFunction;
import com.ciyocloud.common.exception.BusinessException;
import com.ciyocloud.common.mybatis.service.BaseService;
import com.ciyocloud.itam.entity.AccessoriesEntity;
import com.ciyocloud.itam.entity.CategoriesEntity;
import com.ciyocloud.itam.entity.DeviceEntity;
import com.ciyocloud.itam.enums.AssetType;
import com.ciyocloud.itam.service.AccessoriesService;
import com.ciyocloud.itam.service.CategoriesService;
import com.ciyocloud.itam.service.DeviceService;
import com.ciyocloud.system.entity.SysUserEntity;
import com.ciyocloud.system.service.SysUserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class AssetLookupUtils {

    private final DeviceService deviceService;
    private final AccessoriesService accessoriesService;
    private final SysUserService sysUserService;
    private final CategoriesService categoriesService;

    public Long findAssetIdByName(AssetType assetType, String name, Integer rowNum) {
        if (StrUtil.isBlank(name)) {
            return null;
        }
        String errorPrefix = buildErrorPrefix(rowNum);
        try {
            switch (assetType) {
                case DEVICE:
                    return findOneByName(deviceService, DeviceEntity::getName, name, "设备", errorPrefix);
                case ACCESSORY:
                    return findOneByName(accessoriesService, AccessoriesEntity::getName, name, "配件", errorPrefix);
                default:
                    throw new BusinessException(errorPrefix + String.format("不支持的资产类型: %s", assetType));
            }
        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            log.error("查找资产ID失败: assetType={}, name={}", assetType, name, e);
            throw new BusinessException(errorPrefix + String.format("查找 %s '%s' 失败", assetType.getDesc(), name));
        }
    }

    public Long findUserIdByName(String userName, Integer rowNum) {
        if (StrUtil.isBlank(userName)) {
            return null;
        }
        return findOneByNameWithSysUser(userName, "用户", buildErrorPrefix(rowNum));
    }

    public Long findCategoryIdByName(String categoryName, Integer rowNum) {
        if (StrUtil.isBlank(categoryName)) {
            return null;
        }
        return findOneByName(categoriesService, CategoriesEntity::getName, categoryName, "分类", buildErrorPrefix(rowNum));
    }

    private String buildErrorPrefix(Integer rowNum) {
        return rowNum != null ? String.format("第%d行 ", rowNum) : "";
    }

    private <T extends com.ciyocloud.common.entity.SysBaseEntity> Long findOneByName(
            BaseService<T> service,
            SFunction<T, ?> nameField,
            String name,
            String label,
            String errorPrefix) {
        try {
            T entity = service.getOneSafe(
                    new LambdaQueryWrapper<T>().eq(nameField, name)
            );
            if (entity == null) {
                throw new BusinessException(errorPrefix + String.format("%s '%s' 不存在", label, name));
            }
            return entity.getId();
        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            log.error("查找{}ID失败: name={}", label, name, e);
            throw new BusinessException(errorPrefix + String.format("查找 %s '%s' 失败", label, name));
        }
    }

    private Long findOneByNameWithSysUser(String userName, String label, String errorPrefix) {
        try {
            SysUserEntity user = sysUserService.getOne(
                    new LambdaQueryWrapper<SysUserEntity>().eq(SysUserEntity::getUserName, userName)
            );
            if (user == null) {
                throw new BusinessException(errorPrefix + String.format("%s '%s' 不存在", label, userName));
            }
            return user.getId();
        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            log.error("查找{}ID失败: name={}", label, userName, e);
            throw new BusinessException(errorPrefix + String.format("查找 %s '%s' 失败", label, userName));
        }
    }
}
