# CP034 Build 2 experimental benchmark

Isolated review-only BYOB stall recovery build. Original CP034 Slice control and official LABS remain unchanged. Source revision 3d81c2978c2aa2f02e9557cf3639c7a0b4c9c040; source browser regression suite passed. 64 MiB transport windows; 4 MiB logical chunks; pending-read watchdog, one retry at exact last completed logical offset, and fail-closed on persistent stall. No claim of native large-file acceptance; independent source oracle pending. Use separate test Suitcase copies; compare identical inputs and RID states.
