package edu.icesi.wisecuy.repository;

import edu.icesi.wisecuy.model.PaymentStatus;
import edu.icesi.wisecuy.model.SolicitudPago;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface SolicitudPagoRepository extends JpaRepository<SolicitudPago, Long> {
    List<SolicitudPago> findByUserUsernameOrderByCreadoEnDesc(String username);

    @Query("select coalesce(sum(s.cuypoints), 0) from SolicitudPago s " +
            "where s.user.username = :username and s.estado = :estado")
    long sumPendingCuypoints(@Param("username") String username, @Param("estado") PaymentStatus estado);
}
