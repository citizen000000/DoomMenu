const NH_STATE_PICKINGTEAM = 2

::NH_DoomEnt <- self
::NH_DoomWatch <- function()
{
	local p = GetListenServerHost()
	if (p != null && NetProps.GetPropInt(p, "m_iPlayerState") == NH_STATE_PICKINGTEAM)
	{
		SendToConsole("exec nh_doom_off")
		return
	}
	EntFireByHandle(::NH_DoomEnt, "RunScriptCode", "NH_DoomWatch()", 0.1, null, null)
}
EntFireByHandle(self, "RunScriptCode", "NH_DoomWatch()", 1.0, null, null)
