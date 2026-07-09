package com.ciyocloud.itam.service.impl;

import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.ciyocloud.common.exception.BusinessException;
import com.ciyocloud.common.mybatis.service.BaseServiceImpl;
import com.ciyocloud.itam.entity.ApplicationsEntity;
import com.ciyocloud.itam.enums.ApplicationStatus;
import com.ciyocloud.itam.mapper.ApplicationsMapper;
import com.ciyocloud.itam.service.ApplicationsService;
import com.ciyocloud.itam.util.AssetCodeUtils;
import com.ciyocloud.itam.vo.ApplicationsVO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class ApplicationsServiceImpl extends BaseServiceImpl<ApplicationsMapper, ApplicationsEntity> implements ApplicationsService {

    private final AssetCodeUtils assetCodeUtils;

    @Override
    public boolean save(ApplicationsEntity entity) {
        if (StrUtil.isBlank(entity.getApplyNo())) {
            String generatedCode = assetCodeUtils.generateWithFormat(AssetCodeUtils.PREFIX_APPLICATION);
            entity.setApplyNo(generatedCode);
        }
        if (entity.getStatus() == null) {
            entity.setStatus(ApplicationStatus.PENDING);
        }
        return super.save(entity);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean approve(Long id, Long approverId, String remark) {
        ApplicationsEntity application = baseMapper.selectById(id);
        if (application == null) {
            throw new BusinessException("申请单不存在");
        }
        if (application.getStatus() != ApplicationStatus.PENDING) {
            throw new BusinessException("只有待审批的申请可以批准");
        }
        ApplicationsEntity update = new ApplicationsEntity();
        update.setId(id);
        update.setStatus(ApplicationStatus.APPROVED);
        update.setApproverId(approverId);
        update.setApprovalTime(LocalDateTime.now());
        update.setApprovalRemark(remark);
        return updateById(update);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean reject(Long id, Long approverId, String remark) {
        ApplicationsEntity application = baseMapper.selectById(id);
        if (application == null) {
            throw new BusinessException("申请单不存在");
        }
        if (application.getStatus() != ApplicationStatus.PENDING) {
            throw new BusinessException("只有待审批的申请可以拒绝");
        }
        ApplicationsEntity update = new ApplicationsEntity();
        update.setId(id);
        update.setStatus(ApplicationStatus.REJECTED);
        update.setApproverId(approverId);
        update.setApprovalTime(LocalDateTime.now());
        update.setApprovalRemark(remark);
        return updateById(update);
    }

    @Override
    public Page<ApplicationsVO> queryPageVo(Page<ApplicationsEntity> page, ApplicationsEntity query) {
        QueryWrapper<ApplicationsEntity> wrapper = buildQueryWrapper(query);
        Page<ApplicationsVO> voPage = new Page<>(page.getCurrent(), page.getSize());
        return baseMapper.selectPageVo(voPage, wrapper);
    }

    private QueryWrapper<ApplicationsEntity> buildQueryWrapper(ApplicationsEntity query) {
        QueryWrapper<ApplicationsEntity> wrapper = new QueryWrapper<>();
        wrapper.eq("t1.deleted", 0);
        if (query != null) {
            if (query.getStatus() != null) {
                wrapper.eq("t1.status", query.getStatus());
            }
            if (StrUtil.isNotBlank(query.getApplyNo())) {
                wrapper.like("t1.apply_no", query.getApplyNo());
            }
            if (query.getApplicantId() != null) {
                wrapper.eq("t1.applicant_id", query.getApplicantId());
            }
        }
        wrapper.orderByDesc("t1.create_time");
        return wrapper;
    }
}