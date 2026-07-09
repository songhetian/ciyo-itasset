package com.ciyocloud.itam.service.impl;

import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.ciyocloud.common.exception.BusinessException;
import com.ciyocloud.common.mybatis.service.BaseServiceImpl;
import com.ciyocloud.itam.entity.FaultsEntity;
import com.ciyocloud.itam.enums.FaultStatus;
import com.ciyocloud.itam.mapper.FaultsMapper;
import com.ciyocloud.itam.service.FaultsService;
import com.ciyocloud.itam.util.AssetCodeUtils;
import com.ciyocloud.itam.vo.FaultsVO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class FaultsServiceImpl extends BaseServiceImpl<FaultsMapper, FaultsEntity> implements FaultsService {

    private final AssetCodeUtils assetCodeUtils;

    @Override
    public boolean save(FaultsEntity entity) {
        if (StrUtil.isBlank(entity.getFaultNo())) {
            entity.setFaultNo(assetCodeUtils.generateWithFormat(AssetCodeUtils.PREFIX_FAULT));
        }
        if (entity.getStatus() == null) {
            entity.setStatus(FaultStatus.REPORTED);
        }
        if (StrUtil.isBlank(entity.getFaultType())) {
            entity.setFaultType("GENERAL");
        }
        if (entity.getReportTime() == null) {
            entity.setReportTime(LocalDateTime.now());
        }
        return super.save(entity);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean handle(Long id, Long handlerId, String result) {
        FaultsEntity fault = baseMapper.selectById(id);
        if (fault == null) {
            throw new BusinessException("故障单不存在");
        }
        if (fault.getStatus() == FaultStatus.CLOSED) {
            throw new BusinessException("已关闭的故障不能再处理");
        }
        FaultsEntity update = new FaultsEntity();
        update.setId(id);
        update.setStatus(FaultStatus.RESOLVED);
        update.setHandlerId(handlerId);
        update.setHandleTime(LocalDateTime.now());
        update.setHandleResult(result);
        return updateById(update);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean close(Long id) {
        FaultsEntity fault = getById(id);
        if (fault == null) {
            throw new BusinessException("故障单不存在");
        }
        if (fault.getStatus() == FaultStatus.CLOSED) {
            throw new BusinessException("当前状态不允许关闭");
        }
        FaultsEntity update = new FaultsEntity();
        update.setId(id);
        update.setStatus(FaultStatus.CLOSED);
        return updateById(update);
    }

    @Override
    public Page<FaultsVO> queryPageVo(Page<FaultsEntity> page, FaultsEntity query) {
        QueryWrapper<FaultsEntity> wrapper = buildQueryWrapper(query);
        Page<FaultsVO> voPage = new Page<>(page.getCurrent(), page.getSize());
        return baseMapper.selectPageVo(voPage, wrapper);
    }

    private QueryWrapper<FaultsEntity> buildQueryWrapper(FaultsEntity query) {
        QueryWrapper<FaultsEntity> wrapper = new QueryWrapper<>();
        wrapper.eq("t1.deleted", 0);
        if (query != null) {
            if (query.getStatus() != null) {
                wrapper.eq("t1.status", query.getStatus());
            }
            if (StrUtil.isNotBlank(query.getFaultNo())) {
                wrapper.like("t1.fault_no", query.getFaultNo());
            }
            if (query.getDeviceId() != null) {
                wrapper.eq("t1.device_id", query.getDeviceId());
            }
        }
        wrapper.orderByDesc("t1.create_time");
        return wrapper;
    }
}