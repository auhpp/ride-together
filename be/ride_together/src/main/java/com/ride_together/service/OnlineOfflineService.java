package com.ride_together.service;

import java.security.Principal;

public interface OnlineOfflineService {
    void addOnlineUser(Principal user);

    void removeOnlineUser(Principal user);
}
