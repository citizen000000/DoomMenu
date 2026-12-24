"Resource/UI/TextWindow.res"
{
	"info"
	{
		"ControlName"		"CTextWindow"
		"fieldName"		"TextWindow"
		"xpos"			"0"
		"ypos"			"0"
		"wide"			"f0"
		"tall"			"f0"
		"autoResize"		"0"
		"pinCorner"		"0"
		"visible"		"0"
		"enabled"		"1"
		"tabPosition"	"0"
	}

	"HTMLMessage"
	{
		"ControlName"		"HTML"
		"fieldName"		"HTMLMessage"
		"xpos"			"0"
		"ypos"			"0"
		"wide"			"f0"
		"tall"			"f0"
		"autoResize"		"0"
		"pinCorner"		"0"
		"visible"		"1"
		"enabled"		"1"
	}

	"TextMessage"
	{
		"ControlName"		"TextEntry"
		"fieldName"		"TextMessage"
		"xpos"			"0"
		"ypos"			"0"
		"wide"			"0"
		"tall"			"0"
		"visible"		"0"
		"enabled"		"1"
		"editable"		"0"
		"maxchars"		"-1"
	}

	"MessageTitle"
	{
		"ControlName"		"Label"
		"fieldName"		"MessageTitle"
		"xpos"		"0"
		"ypos"		"0"
		"wide"		"0"
		"tall"		"0"
		"visible"		"0"
		"enabled"		"1"
		"labelText"		""
	}

	"ok"
	{
		"ControlName"		"Button"
		"fieldName"		"ok"
		"xpos"			"0"
		"ypos"			"0"
		"wide"			"0"
		"tall"			"0"
		"zpos"			"10"
		"visible"		"0"
		"enabled"		"1"
		"labelText"		"X"
		"textAlignment"		"center"
		"command"		"nh_noop"
		"default"		"0"
	}

	"nh_exit"
	{
		"ControlName"		"Button"
		"fieldName"		"nh_exit"
		"xpos"			"r64"
		"ypos"			"2"
		"wide"			"60"
		"tall"			"14"
		"zpos"			"20"
		"visible"		"1"
		"enabled"		"1"
		"labelText"		"QUIT DOOM"
		"textAlignment"		"center"
		"command"		"okay"
		"paintbackground"	"0"
		"paintborder"		"0"
		"defaultFgColor_override"	"176 122 104 255"
		"armedFgColor_override"		"255 60 90 255"
		"depressedFgColor_override"	"255 255 255 255"
	}

	"TopLeftPanel"		{ "fieldName" "TopLeftPanel"		"visible" "0" "wide" "0" "tall" "0" }
	"TopRightPanel"		{ "fieldName" "TopRightPanel"		"visible" "0" "wide" "0" "tall" "0" }
	"BottomLeftPanel"	{ "fieldName" "BottomLeftPanel"		"visible" "0" "wide" "0" "tall" "0" }
	"BottomRightPanel"	{ "fieldName" "BottomRightPanel"	"visible" "0" "wide" "0" "tall" "0" }
	"TopSolid"		{ "fieldName" "TopSolid"		"visible" "0" "wide" "0" "tall" "0" }
	"UpperMiddleSolid"	{ "fieldName" "UpperMiddleSolid"	"visible" "0" "wide" "0" "tall" "0" }
	"LowerMiddleSolid"	{ "fieldName" "LowerMiddleSolid"	"visible" "0" "wide" "0" "tall" "0" }
	"BottomSolid"		{ "fieldName" "BottomSolid"		"visible" "0" "wide" "0" "tall" "0" }
	"TopClear"		{ "fieldName" "TopClear"		"visible" "0" "wide" "0" "tall" "0" }
	"BottomClear"		{ "fieldName" "BottomClear"		"visible" "0" "wide" "0" "tall" "0" }
	"LeftClear"		{ "fieldName" "LeftClear"		"visible" "0" "wide" "0" "tall" "0" }
	"RightClear"		{ "fieldName" "RightClear"		"visible" "0" "wide" "0" "tall" "0" }
	"ExclamationPanel"	{ "fieldName" "ExclamationPanel"	"visible" "0" "wide" "0" "tall" "0" }
	"CaptionLabel"		{ "fieldName" "CaptionLabel"		"visible" "0" "wide" "0" "tall" "0" }
}
