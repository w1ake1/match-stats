package com.fenglin.springboottest.service.impl;

import com.fenglin.springboottest.entity.Team;
import com.fenglin.springboottest.mapper.TeamMapper;
import com.fenglin.springboottest.service.TeamService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;

@Service
public class TeamServiceImpl extends ServiceImpl<TeamMapper, Team> implements TeamService {
}
