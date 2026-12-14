package com.fenglin.springboottest.service.impl;

import com.fenglin.springboottest.entity.EventInfo;
import com.fenglin.springboottest.mapper.EventInfoMapper;
import com.fenglin.springboottest.service.EventInfoService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;

@Service
public class EventInfoServiceImpl extends ServiceImpl<EventInfoMapper, EventInfo> implements EventInfoService {
}
