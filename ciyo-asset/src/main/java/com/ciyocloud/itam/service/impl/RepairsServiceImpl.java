package com.ciyocloud.itam.service.impl;

import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.ciyocloud.common.exception.BusinessException;
import com.ciyocloud.common.mybatis.service.BaseServiceImpl;
import com.ciyocloud.itam.entity.RepairsEntity;
import com.ciyocloud.itam.enums.RepairStatus;
import com.ciyocloud.itam.mapper.RepairsMapper;
import com.ciyocloud.itam.service.RepairsService;
import com.ciyocloud.itam.util.AssetCodeUtils;
import com.ciyocloud.itam.vo.RepairsVO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class RepairsServiceImpl extends BaseServiceImpl<RepairsMapper, RepairsEntity> implements RepairsService {

    private final AssetCodeUtils assetCodeUtils;

    @Override
    public boolean save(RepairsEntity entity) {
        if (StrUtil.isBlank(entity.getRepairNo())) {
            entity.setRepairNo(assetCodeUtils.generateWithFormat(AssetCodeUtils.PREFIX_REPAIR));
        }
        if (entity.getStatus() == null) {
            entity.setStatus(RepairStatus.PENDING);
        }
        if (StrUtil.isBlank(entity.getRepairType())) {
            entity.setRepairType("GENERAL");
        }
        if (entity.getRepairDate() == null) {
            entity.setRepairDate(LocalDateTime.now());
        }
        return super.save(entity);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean start(Long id, Long repairmanId) {
        RepairsEntity repair = baseMapper.selectById(id);
        if (repair == null) {
            throw new BusinessException("维修单不存在");
        }
        if (repair.getStatus() != RepairStatus.PENDING) {
            throw new BusinessException("只有待处理的维修单可以开始");
        }
        RepairsEntity update = new RepairsEntity();
        update.setId(id);
        update.setStatus(RepairStatus.IN_PROGRESS);
        update.setRepairmanId(repairmanId);
        return updateById(update);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean complete(Long id, BigDecimal cost, String resultDesc) {
        RepairsEntity repair = getById(id);
        if (repair == null) {
            throw new BusinessException("维修单不存在");
        }
        if (repair.getStatus() != RepairStatus.IN_PROGRESS) {
            throw new BusinessException("只有维修中的维修单可以完成");
        }
        RepairsEntity update = new RepairsEntity();
        update.setId(id);
        update.setStatus(RepairStatus.COMPLETED);
        update.setRepairCost(cost);
        update.setResultDesc(resultDesc);
        update.setCompleteTime(LocalDateTime.now());
        return updateById(update);
    }

    @Override
    public Page<RepairsVO> queryPageVo(Page<RepairsEntity> page, RepairsEntity query) {
        QueryWrapper<RepairsEntity> wrapper = buildQueryWrapper(query);
        Page<RepairsVO> voPage = new Page<>(page.getCurrent(), page.getSize());
        return baseMapper.selectPageVo(voPage, wrapper);
    }

    private QueryWrapper<RepairsEntity> buildQueryWrapper(RepairsEntity query) {
        QueryWrapper<RepairsEntity> wrapper = new QueryWrapper<>();
        wrapper.eq("t1.deleted", 0);
        if (query != null) {
            if (query.getStatus() != null) {
                wrapper.eq("t1.status", query.getStatus());
            }
            if (StrUtil.isNotBlank(query.getRepairNo())) {
                wrapper.like("t1.repair_no", query.getRepairNo());
            }
            if (query.getDeviceId() != null) {
                wrapper.eq("t1.device_id", query.getDeviceId());
            }
        }
        wrapper.orderByDesc("t1.create_time");
        return wrapper;
    }
}